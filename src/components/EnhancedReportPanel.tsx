import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  Download, 
  Mail, 
  Printer, 
  Share2, 
  Copy, 
  Check,
  X,
  Calendar,
  TrendingUp,
  AlertCircle,
  ChevronDown
} from 'lucide-react';
import { exportService } from '../services/exportService';
import { shareService } from '../services/shareService';
import { showToast } from './ErrorHandling';
import { LoadingSpinner } from './LoadingStates';

// Types
export interface EnhancedReportData {
  id: string;
  title: string;
  type: 'claims' | 'financial' | 'operational' | 'analytics' | 'custom';
  summary: string;
  generatedAt: string;
  dateRange: {
    start: string;
    end: string;
  };
  metrics: {
    name: string;
    value: string | number;
    change?: string | number;
    trend?: 'up' | 'down' | 'neutral';
    unit?: string;
  }[];
  charts?: {
    type: 'line' | 'bar' | 'pie' | 'area';
    title: string;
    data: any;
  }[];
  details: {
    section: string;
    content: string;
    data?: any[];
  }[];
  recommendations?: string[];
  metadata?: {
    author?: string;
    department?: string;
    tags?: string[];
    version?: string;
  };
}

interface EnhancedReportPanelProps {
  report: EnhancedReportData;
  onClose: () => void;
  onSchedule?: () => void;
}

// Styled Components
const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const Panel = styled(motion.div)`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
`;

const Header = styled.div`
  padding: 24px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`;

const HeaderInfo = styled.div`
  flex: 1;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px;
`;

const Subtitle = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;

const Section = styled.section`
  margin-bottom: 32px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 16px;
`;

const Summary = styled.p`
  font-size: 16px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 24px;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const MetricCard = styled.div`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
`;

const MetricLabel = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 8px;
`;

const MetricValue = styled.div`
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;

const MetricChange = styled.div<{ $trend?: 'up' | 'down' | 'neutral' }>`
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 4px;
  color: ${({ theme, $trend }) => {
    switch ($trend) {
      case 'up': return theme.colors.success;
      case 'down': return theme.colors.error;
      default: return theme.colors.textSecondary;
    }
  }};
`;

const DetailContent = styled.div`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  
  p {
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.text};
    margin: 0;
  }
`;

const RecommendationList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const RecommendationItem = styled.li`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  margin-bottom: 8px;
  
  svg {
    flex-shrink: 0;
    margin-top: 2px;
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const Footer = styled.div`
  padding: 20px 24px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
`;

const FooterInfo = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const ActionButton = styled.button<{ $variant?: 'primary' | 'secondary' }>`
  background: ${({ theme, $variant }) => 
    $variant === 'primary' ? theme.colors.primary : theme.colors.backgroundLight};
  color: ${({ theme, $variant }) => 
    $variant === 'primary' ? 'white' : theme.colors.text};
  border: 1px solid ${({ theme, $variant }) => 
    $variant === 'primary' ? theme.colors.primary : theme.colors.border};
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  position: relative;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

const DropdownMenu = styled(motion.div)`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 200px;
  z-index: 100;
`;

const MenuItem = styled.button`
  width: 100%;
  padding: 12px 16px;
  background: none;
  border: none;
  text-align: left;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: background 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
  
  &:first-child {
    border-radius: 8px 8px 0 0;
  }
  
  &:last-child {
    border-radius: 0 0 8px 8px;
  }
`;

const ShareModal = styled(motion.div)`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  z-index: 1001;
  max-width: 400px;
  width: 90%;
`;

const ShareTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 16px;
`;

const EmailInput = styled.input`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  font-size: 14px;
  margin-bottom: 16px;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

// Component
export const EnhancedReportPanel: React.FC<EnhancedReportPanelProps> = ({
  report,
  onClose,
  onSchedule
}) => {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  
  const handleDownload = async (format: 'pdf' | 'excel' | 'csv' | 'json') => {
    setDownloading(true);
    setShowDownloadMenu(false);
    
    try {
      const filename = `${report.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}`;
      
      switch (format) {
        case 'pdf':
          // Convert report to ExportData format
          const pdfData = {
            sections: [
              {
                type: 'text' as const,
                title: 'Summary',
                data: report.summary
              },
              {
                type: 'table' as const,
                title: 'Key Metrics',
                data: {
                  headers: ['Metric', 'Value', 'Change', 'Trend'],
                  rows: report.metrics.map(m => [
                    m.name,
                    `${m.value}${m.unit || ''}`,
                    m.change || '-',
                    m.trend || '-'
                  ])
                }
              },
              ...report.details.map(d => ({
                type: 'text' as const,
                title: d.section,
                data: d.content
              }))
            ],
            metadata: report.metadata
          };
          
          await exportService.export(pdfData, 'pdf', filename);
          break;
          
        case 'excel':
          const excelData = [
            ...report.metrics.map(m => ({
              Metric: m.name,
              Value: m.value,
              Change: m.change,
              Trend: m.trend
            })),
            ...report.details.flatMap(d => d.data || [])
          ];
          
          await exportService.export(excelData, 'excel', filename);
          break;
          
        case 'csv':
          const csvData = report.metrics.map(m => ({
            metric: m.name,
            value: m.value,
            change: m.change,
            trend: m.trend
          }));
          
          await exportService.export(csvData, 'csv', filename);
          break;
          
        case 'json':
          // Convert to array format for JSON export
          const jsonData = [{
            ...report,
            exportedAt: new Date().toISOString()
          }];
          await exportService.export(jsonData, 'json', filename);
          break;
      }
      
      showToast({
        type: 'success',
        title: 'Download Complete',
        message: `${report.title} has been downloaded as ${format.toUpperCase()}`
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Download Failed',
        message: 'Failed to download the report. Please try again.'
      });
    } finally {
      setDownloading(false);
    }
  };
  
  const handleShare = async (method: 'email' | 'slack' | 'teams' | 'link') => {
    setSharing(true);
    
    try {
      const shareData = {
        title: report.title,
        summary: report.summary,
        url: `${window.location.origin}/reports/${report.id}`
      };
      
      switch (method) {
        case 'email':
          if (!shareEmail) {
            showToast({
              type: 'warning',
              title: 'Email Required',
              message: 'Please enter an email address'
            });
            setSharing(false);
            return;
          }
          
          await shareService.share({
            title: report.title,
            description: report.summary,
            url: shareData.url
          }, {
            channel: 'email',
            recipients: [shareEmail],
            subject: `ClaimIQ Report: ${report.title}`,
            message: `${report.summary}\n\nView the full report: ${shareData.url}`
          });
          setShowShareModal(false);
          break;
          
        case 'slack':
          await shareService.share({
            title: report.title,
            description: report.summary,
            url: shareData.url,
            metadata: {
              'Type': report.type,
              'Generated': new Date(report.generatedAt).toLocaleString()
            }
          }, {
            channel: 'slack',
            message: `New report available: ${report.title}`
          });
          break;
          
        case 'teams':
          await shareService.share({
            title: report.title,
            description: report.summary,
            url: shareData.url,
            metadata: {
              'Type': report.type,
              'Generated': new Date(report.generatedAt).toLocaleString()
            }
          }, {
            channel: 'teams',
            message: report.summary
          });
          break;
          
        case 'link':
          await navigator.clipboard.writeText(shareData.url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
          break;
      }
      
      if (method !== 'link') {
        showToast({
          type: 'success',
          title: 'Report Shared',
          message: `Report has been shared via ${method}`
        });
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Share Failed',
        message: 'Failed to share the report. Please try again.'
      });
    } finally {
      setSharing(false);
    }
  };
  
  const handlePrint = () => {
    window.print();
  };
  
  const handleCopy = async () => {
    const reportText = `
${report.title}

Summary:
${report.summary}

Date Range: ${new Date(report.dateRange.start).toLocaleDateString()} - ${new Date(report.dateRange.end).toLocaleDateString()}

Key Metrics:
${report.metrics.map(m => `- ${m.name}: ${m.value} ${m.change ? `(${m.change})` : ''}`).join('\n')}

${report.details.map(d => `
${d.section}:
${d.content}
`).join('\n')}

${report.recommendations ? `
Recommendations:
${report.recommendations.map(r => `- ${r}`).join('\n')}
` : ''}

Generated: ${new Date(report.generatedAt).toLocaleString()}
    `.trim();
    
    await navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  return (
    <>
      <Overlay
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <Panel
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <Header>
            <HeaderInfo>
              <Title>{report.title}</Title>
              <Subtitle>
                <span>
                  <Calendar size={14} style={{ marginRight: 4, display: 'inline' }} />
                  {new Date(report.dateRange.start).toLocaleDateString()} - 
                  {new Date(report.dateRange.end).toLocaleDateString()}
                </span>
                <span>Generated: {new Date(report.generatedAt).toLocaleString()}</span>
              </Subtitle>
            </HeaderInfo>
            <CloseButton onClick={onClose}>
              <X size={24} />
            </CloseButton>
          </Header>
          
          <Content>
            <Section>
              <Summary>{report.summary}</Summary>
            </Section>
            
            {report.metrics.length > 0 && (
              <Section>
                <SectionTitle>Key Metrics</SectionTitle>
                <MetricsGrid>
                  {report.metrics.map((metric, index) => (
                    <MetricCard key={index}>
                      <MetricLabel>{metric.name}</MetricLabel>
                      <MetricValue>
                        {metric.value}{metric.unit || ''}
                      </MetricValue>
                      {metric.change && (
                        <MetricChange $trend={metric.trend}>
                          {metric.trend === 'up' && <TrendingUp size={14} />}
                          {metric.trend === 'down' && <TrendingUp size={14} style={{ transform: 'rotate(180deg)' }} />}
                          {metric.change}
                        </MetricChange>
                      )}
                    </MetricCard>
                  ))}
                </MetricsGrid>
              </Section>
            )}
            
            {report.details.map((detail, index) => (
              <Section key={index}>
                <SectionTitle>{detail.section}</SectionTitle>
                <DetailContent>
                  <p>{detail.content}</p>
                </DetailContent>
              </Section>
            ))}
            
            {report.recommendations && report.recommendations.length > 0 && (
              <Section>
                <SectionTitle>Recommendations</SectionTitle>
                <RecommendationList>
                  {report.recommendations.map((rec, index) => (
                    <RecommendationItem key={index}>
                      <AlertCircle size={16} />
                      <span>{rec}</span>
                    </RecommendationItem>
                  ))}
                </RecommendationList>
              </Section>
            )}
          </Content>
          
          <Footer>
            <FooterInfo>
              {report.metadata?.author && `Created by ${report.metadata.author}`}
              {report.metadata?.version && ` • Version ${report.metadata.version}`}
            </FooterInfo>
            
            <Actions>
              <ActionButton onClick={handleCopy}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy'}
              </ActionButton>
              
              <ActionButton onClick={handlePrint}>
                <Printer size={16} />
                Print
              </ActionButton>
              
              <ActionButton onClick={() => setShowShareModal(true)} disabled={sharing}>
                <Share2 size={16} />
                Share
              </ActionButton>
              
              {onSchedule && (
                <ActionButton onClick={onSchedule}>
                  <Calendar size={16} />
                  Schedule
                </ActionButton>
              )}
              
              <div style={{ position: 'relative' }}>
                <ActionButton 
                  $variant="primary"
                  onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                  disabled={downloading}
                >
                  <Download size={16} />
                  {downloading ? 'Downloading...' : 'Download'}
                  <ChevronDown size={16} />
                </ActionButton>
                
                <AnimatePresence>
                  {showDownloadMenu && (
                    <DropdownMenu
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <MenuItem onClick={() => handleDownload('pdf')}>
                        <FileText size={16} />
                        Download as PDF
                      </MenuItem>
                      <MenuItem onClick={() => handleDownload('excel')}>
                        <FileText size={16} />
                        Download as Excel
                      </MenuItem>
                      <MenuItem onClick={() => handleDownload('csv')}>
                        <FileText size={16} />
                        Download as CSV
                      </MenuItem>
                      <MenuItem onClick={() => handleDownload('json')}>
                        <FileText size={16} />
                        Download as JSON
                      </MenuItem>
                    </DropdownMenu>
                  )}
                </AnimatePresence>
              </div>
            </Actions>
          </Footer>
        </Panel>
      </Overlay>
      
      <AnimatePresence>
        {showShareModal && (
          <>
            <Overlay
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShareModal(false)}
            />
            <ShareModal
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <ShareTitle>Share Report</ShareTitle>
              
              <EmailInput
                type="email"
                placeholder="Enter email address"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
              />
              
              <Actions>
                <ActionButton 
                  $variant="primary" 
                  onClick={() => handleShare('email')}
                  disabled={!shareEmail || sharing}
                  style={{ width: '100%' }}
                >
                  <Mail size={16} />
                  Send via Email
                </ActionButton>
              </Actions>
              
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e0e0e0' }}>
                <Actions>
                  <ActionButton onClick={() => handleShare('slack')} disabled={sharing}>
                    Share to Slack
                  </ActionButton>
                  <ActionButton onClick={() => handleShare('teams')} disabled={sharing}>
                    Share to Teams
                  </ActionButton>
                  <ActionButton onClick={() => handleShare('link')} disabled={sharing}>
                    {copied ? 'Link Copied!' : 'Copy Link'}
                  </ActionButton>
                </Actions>
              </div>
            </ShareModal>
          </>
        )}
      </AnimatePresence>
    </>
  );
};