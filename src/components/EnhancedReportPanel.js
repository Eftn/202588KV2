import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Download, Mail, Printer, Share2, Copy, Check, X, Calendar, TrendingUp, AlertCircle, ChevronDown } from 'lucide-react';
import { exportService } from '../services/exportService';
import { shareService } from '../services/shareService';
import { showToast } from './ErrorHandling';
// Styled Components
const Overlay = styled(motion.div) `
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
const Panel = styled(motion.div) `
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
const Header = styled.div `
  padding: 24px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`;
const HeaderInfo = styled.div `
  flex: 1;
`;
const Title = styled.h2 `
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px;
`;
const Subtitle = styled.div `
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const CloseButton = styled.button `
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;
const Content = styled.div `
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;
const Section = styled.section `
  margin-bottom: 32px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;
const SectionTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 16px;
`;
const Summary = styled.p `
  font-size: 16px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 24px;
`;
const MetricsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;
const MetricCard = styled.div `
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
`;
const MetricLabel = styled.div `
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 8px;
`;
const MetricValue = styled.div `
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;
const MetricChange = styled.div `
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
const DetailContent = styled.div `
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
const RecommendationList = styled.ul `
  list-style: none;
  padding: 0;
  margin: 0;
`;
const RecommendationItem = styled.li `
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
const Footer = styled.div `
  padding: 20px 24px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
`;
const FooterInfo = styled.div `
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const Actions = styled.div `
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;
const ActionButton = styled.button `
  background: ${({ theme, $variant }) => $variant === 'primary' ? theme.colors.primary : theme.colors.backgroundLight};
  color: ${({ theme, $variant }) => $variant === 'primary' ? 'white' : theme.colors.text};
  border: 1px solid ${({ theme, $variant }) => $variant === 'primary' ? theme.colors.primary : theme.colors.border};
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
const DropdownMenu = styled(motion.div) `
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
const MenuItem = styled.button `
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
const ShareModal = styled(motion.div) `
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
const ShareTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 16px;
`;
const EmailInput = styled.input `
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
export const EnhancedReportPanel = ({ report, onClose, onSchedule }) => {
    const [showDownloadMenu, setShowDownloadMenu] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [sharing, setSharing] = useState(false);
    const [copied, setCopied] = useState(false);
    const [shareEmail, setShareEmail] = useState('');
    const handleDownload = async (format) => {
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
                                type: 'text',
                                title: 'Summary',
                                data: report.summary
                            },
                            {
                                type: 'table',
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
                                type: 'text',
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
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'Download Failed',
                message: 'Failed to download the report. Please try again.'
            });
        }
        finally {
            setDownloading(false);
        }
    };
    const handleShare = async (method) => {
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
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'Share Failed',
                message: 'Failed to share the report. Please try again.'
            });
        }
        finally {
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
    return (_jsxs(_Fragment, { children: [_jsx(Overlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, children: _jsxs(Panel, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, onClick: (e) => e.stopPropagation(), children: [_jsxs(Header, { children: [_jsxs(HeaderInfo, { children: [_jsx(Title, { children: report.title }), _jsxs(Subtitle, { children: [_jsxs("span", { children: [_jsx(Calendar, { size: 14, style: { marginRight: 4, display: 'inline' } }), new Date(report.dateRange.start).toLocaleDateString(), " -", new Date(report.dateRange.end).toLocaleDateString()] }), _jsxs("span", { children: ["Generated: ", new Date(report.generatedAt).toLocaleString()] })] })] }), _jsx(CloseButton, { onClick: onClose, children: _jsx(X, { size: 24 }) })] }), _jsxs(Content, { children: [_jsx(Section, { children: _jsx(Summary, { children: report.summary }) }), report.metrics.length > 0 && (_jsxs(Section, { children: [_jsx(SectionTitle, { children: "Key Metrics" }), _jsx(MetricsGrid, { children: report.metrics.map((metric, index) => (_jsxs(MetricCard, { children: [_jsx(MetricLabel, { children: metric.name }), _jsxs(MetricValue, { children: [metric.value, metric.unit || ''] }), metric.change && (_jsxs(MetricChange, { "$trend": metric.trend, children: [metric.trend === 'up' && _jsx(TrendingUp, { size: 14 }), metric.trend === 'down' && _jsx(TrendingUp, { size: 14, style: { transform: 'rotate(180deg)' } }), metric.change] }))] }, index))) })] })), report.details.map((detail, index) => (_jsxs(Section, { children: [_jsx(SectionTitle, { children: detail.section }), _jsx(DetailContent, { children: _jsx("p", { children: detail.content }) })] }, index))), report.recommendations && report.recommendations.length > 0 && (_jsxs(Section, { children: [_jsx(SectionTitle, { children: "Recommendations" }), _jsx(RecommendationList, { children: report.recommendations.map((rec, index) => (_jsxs(RecommendationItem, { children: [_jsx(AlertCircle, { size: 16 }), _jsx("span", { children: rec })] }, index))) })] }))] }), _jsxs(Footer, { children: [_jsxs(FooterInfo, { children: [report.metadata?.author && `Created by ${report.metadata.author}`, report.metadata?.version && ` • Version ${report.metadata.version}`] }), _jsxs(Actions, { children: [_jsxs(ActionButton, { onClick: handleCopy, children: [copied ? _jsx(Check, { size: 16 }) : _jsx(Copy, { size: 16 }), copied ? 'Copied!' : 'Copy'] }), _jsxs(ActionButton, { onClick: handlePrint, children: [_jsx(Printer, { size: 16 }), "Print"] }), _jsxs(ActionButton, { onClick: () => setShowShareModal(true), disabled: sharing, children: [_jsx(Share2, { size: 16 }), "Share"] }), onSchedule && (_jsxs(ActionButton, { onClick: onSchedule, children: [_jsx(Calendar, { size: 16 }), "Schedule"] })), _jsxs("div", { style: { position: 'relative' }, children: [_jsxs(ActionButton, { "$variant": "primary", onClick: () => setShowDownloadMenu(!showDownloadMenu), disabled: downloading, children: [_jsx(Download, { size: 16 }), downloading ? 'Downloading...' : 'Download', _jsx(ChevronDown, { size: 16 })] }), _jsx(AnimatePresence, { children: showDownloadMenu && (_jsxs(DropdownMenu, { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, children: [_jsxs(MenuItem, { onClick: () => handleDownload('pdf'), children: [_jsx(FileText, { size: 16 }), "Download as PDF"] }), _jsxs(MenuItem, { onClick: () => handleDownload('excel'), children: [_jsx(FileText, { size: 16 }), "Download as Excel"] }), _jsxs(MenuItem, { onClick: () => handleDownload('csv'), children: [_jsx(FileText, { size: 16 }), "Download as CSV"] }), _jsxs(MenuItem, { onClick: () => handleDownload('json'), children: [_jsx(FileText, { size: 16 }), "Download as JSON"] })] })) })] })] })] })] }) }), _jsx(AnimatePresence, { children: showShareModal && (_jsxs(_Fragment, { children: [_jsx(Overlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: () => setShowShareModal(false) }), _jsxs(ShareModal, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, children: [_jsx(ShareTitle, { children: "Share Report" }), _jsx(EmailInput, { type: "email", placeholder: "Enter email address", value: shareEmail, onChange: (e) => setShareEmail(e.target.value) }), _jsx(Actions, { children: _jsxs(ActionButton, { "$variant": "primary", onClick: () => handleShare('email'), disabled: !shareEmail || sharing, style: { width: '100%' }, children: [_jsx(Mail, { size: 16 }), "Send via Email"] }) }), _jsx("div", { style: { marginTop: 16, paddingTop: 16, borderTop: '1px solid #e0e0e0' }, children: _jsxs(Actions, { children: [_jsx(ActionButton, { onClick: () => handleShare('slack'), disabled: sharing, children: "Share to Slack" }), _jsx(ActionButton, { onClick: () => handleShare('teams'), disabled: sharing, children: "Share to Teams" }), _jsx(ActionButton, { onClick: () => handleShare('link'), disabled: sharing, children: copied ? 'Link Copied!' : 'Copy Link' })] }) })] })] })) })] }));
};
