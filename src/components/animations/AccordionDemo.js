import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import styled from 'styled-components';
import { Accordion, AccordionItem, CollapsibleSection, FAQAccordion, NestedAccordion } from './AccordionAnimation';
import { FileText, Settings } from 'lucide-react';
const DemoContainer = styled.div `
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
`;
const Section = styled.section `
  margin-bottom: 60px;
`;
const Title = styled.h1 `
  font-size: 32px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 16px;
`;
const Subtitle = styled.p `
  font-size: 18px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 40px;
`;
const SectionTitle = styled.h2 `
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 24px;
`;
const Grid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
`;
const Card = styled.div `
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 24px;
`;
const IconWrapper = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  color: ${({ theme }) => theme.colors.primary};
`;
const ContentBlock = styled.div `
  padding: 16px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  margin-bottom: 16px;
`;
const AccordionDemo = () => {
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
                        content: _jsx("p", { children: "Modular, reusable UI components built with React and TypeScript" })
                    },
                    {
                        title: "State Management",
                        content: _jsx("p", { children: "Zustand for efficient state management with persistence" })
                    },
                    {
                        title: "Animation System",
                        content: _jsx("p", { children: "Framer Motion for smooth, accessible animations" })
                    }
                ]
            },
            {
                title: "Backend Services",
                children: [
                    {
                        title: "API Gateway",
                        content: _jsx("p", { children: "RESTful APIs with GraphQL support for flexible data fetching" })
                    },
                    {
                        title: "ML Pipeline",
                        content: _jsx("p", { children: "TensorFlow.js for real-time inference and model serving" })
                    },
                    {
                        title: "Data Layer",
                        content: _jsx("p", { children: "PostgreSQL for structured data, Redis for caching" })
                    }
                ]
            },
            {
                title: "Security Infrastructure",
                children: [
                    {
                        title: "Authentication",
                        content: _jsx("p", { children: "OAuth 2.0, SAML, and MFA support" })
                    },
                    {
                        title: "Encryption",
                        content: _jsx("p", { children: "AES-256 encryption at rest and in transit" })
                    },
                    {
                        title: "Compliance",
                        content: _jsx("p", { children: "HIPAA, SOC2, and GDPR compliant infrastructure" })
                    }
                ]
            }
        ]
    };
    return (_jsxs(DemoContainer, { children: [_jsxs(Section, { children: [_jsx(Title, { children: "Accordion Animation Components" }), _jsx(Subtitle, { children: "Smooth, accessible accordion components with multiple styles and configurations" })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Basic Accordion Group" }), _jsxs(Accordion, { title: "System Configuration", allowMultiple: true, defaultExpanded: [0], children: [_jsxs(AccordionItem, { title: "General Settings", subtitle: "Configure basic system parameters", icon: "chevron", children: [_jsxs(ContentBlock, { children: [_jsx("h4", { children: "Application Settings" }), _jsx("p", { children: "Configure timezone, language, and regional preferences for your organization." })] }), _jsxs(ContentBlock, { children: [_jsx("h4", { children: "Notification Preferences" }), _jsx("p", { children: "Set up email, SMS, and in-app notification settings for different event types." })] })] }), _jsxs(AccordionItem, { title: "Security Configuration", subtitle: "Manage security and compliance settings", icon: "chevron", children: [_jsxs(ContentBlock, { children: [_jsx("h4", { children: "Password Policy" }), _jsx("p", { children: "Define password complexity requirements, expiration rules, and lockout policies." })] }), _jsxs(ContentBlock, { children: [_jsx("h4", { children: "Session Management" }), _jsx("p", { children: "Configure session timeout, concurrent session limits, and device restrictions." })] })] }), _jsxs(AccordionItem, { title: "Integration Settings", subtitle: "Configure external system connections", icon: "chevron", children: [_jsxs(ContentBlock, { children: [_jsx("h4", { children: "API Endpoints" }), _jsx("p", { children: "Manage API keys, webhooks, and external service configurations." })] }), _jsxs(ContentBlock, { children: [_jsx("h4", { children: "Data Sync" }), _jsx("p", { children: "Set up automated data synchronization schedules and mapping rules." })] })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Icon Variations" }), _jsxs(Grid, { children: [_jsxs(Card, { children: [_jsxs(IconWrapper, { children: [_jsx(FileText, { size: 24 }), _jsx("h3", { children: "Documentation" })] }), _jsxs(Accordion, { allowMultiple: false, children: [_jsx(AccordionItem, { title: "Getting Started Guide", icon: "plus", children: _jsx("p", { children: "Learn the basics of ClaimIQ with our comprehensive getting started guide." }) }), _jsx(AccordionItem, { title: "API Reference", icon: "plus", children: _jsx("p", { children: "Detailed documentation of all available API endpoints and parameters." }) }), _jsx(AccordionItem, { title: "Best Practices", icon: "plus", children: _jsx("p", { children: "Industry best practices for claims management and workflow optimization." }) })] })] }), _jsxs(Card, { children: [_jsxs(IconWrapper, { children: [_jsx(Settings, { size: 24 }), _jsx("h3", { children: "Advanced Features" })] }), _jsxs(Accordion, { allowMultiple: true, children: [_jsx(AccordionItem, { title: "ML Model Configuration", icon: "arrow", children: _jsx("p", { children: "Configure machine learning models for denial prediction and anomaly detection." }) }), _jsx(AccordionItem, { title: "Custom Workflows", icon: "arrow", children: _jsx("p", { children: "Design and implement custom claim processing workflows for your organization." }) }), _jsx(AccordionItem, { title: "Reporting Engine", icon: "arrow", children: _jsx("p", { children: "Create custom reports and dashboards with our flexible reporting engine." }) })] })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "FAQ Accordion" }), _jsx(FAQAccordion, { items: faqItems })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Collapsible Sections" }), _jsxs(Grid, { children: [_jsxs(Card, { children: [_jsx("h3", { style: { marginBottom: 20 }, children: "Quick Actions" }), _jsx(CollapsibleSection, { title: "Recent Claims", defaultExpanded: true, children: _jsx(ContentBlock, { children: _jsx("p", { children: "View and manage your most recent claim submissions." }) }) }), _jsx(CollapsibleSection, { title: "Pending Appeals", children: _jsx(ContentBlock, { children: _jsx("p", { children: "Track appeals awaiting review or additional documentation." }) }) }), _jsx(CollapsibleSection, { title: "Analytics Summary", children: _jsx(ContentBlock, { children: _jsx("p", { children: "Quick overview of key performance metrics and trends." }) }) })] }), _jsxs(Card, { children: [_jsx("h3", { style: { marginBottom: 20 }, children: "User Preferences" }), _jsx(CollapsibleSection, { title: "Display Settings", children: _jsx(ContentBlock, { children: _jsx("p", { children: "Customize dashboard layout, theme, and display preferences." }) }) }), _jsx(CollapsibleSection, { title: "Notification Settings", children: _jsx(ContentBlock, { children: _jsx("p", { children: "Manage how and when you receive system notifications." }) }) }), _jsx(CollapsibleSection, { title: "Privacy Options", children: _jsx(ContentBlock, { children: _jsx("p", { children: "Control data sharing and privacy settings for your account." }) }) })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Nested Accordion" }), _jsx(Card, { children: _jsx(NestedAccordion, { data: nestedData }) })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Performance Features" }), _jsxs(Card, { children: [_jsx("h3", { style: { marginBottom: 20 }, children: "Accessibility & Performance" }), _jsxs("ul", { style: { lineHeight: 1.8, color: '#666' }, children: [_jsx("li", { children: "Fully keyboard accessible with proper ARIA attributes" }), _jsx("li", { children: "Respects user's reduced motion preferences" }), _jsx("li", { children: "Smooth animations with hardware acceleration" }), _jsx("li", { children: "Lazy rendering of collapsed content for performance" }), _jsx("li", { children: "Touch-friendly with proper hit targets" }), _jsx("li", { children: "Screen reader announcements for state changes" }), _jsx("li", { children: "Customizable animation duration and easing" }), _jsx("li", { children: "Zero layout shift during expand/collapse" })] })] })] })] }));
};
export default AccordionDemo;
