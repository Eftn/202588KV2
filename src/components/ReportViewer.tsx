import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import ReportPanel, { ReportData } from './ReportPanel';
import { FiFileText, FiDownload, FiEye, FiX } from 'react-icons/fi';
import { useToastContext } from '../contexts/ToastContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface Report {
    id: string;
    useCaseId: string;
    title: string;
    summary: string;
    timestamp: string;
    details: Array<{
        section: string;
        content: string;
    }>;
    metrics?: Array<{
        name: string;
        value: string | number;
        change?: string | number;
        trend?: 'up' | 'down' | 'neutral';
    }>;
    recommendations?: string[];
}

interface ReportViewerProps {
    reports: Report[];
    onClose?: () => void;
}

const ViewerContainer = styled(motion.div)`
  position: fixed;
  right: 20px;
  top: 80px;
  width: 400px;
  max-height: calc(100vh - 100px);
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  z-index: 100;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ViewerHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const HeaderTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
  }
`;

const ReportsList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px;
`;

const ReportCard = styled(motion.div)`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  &:last-child {
    margin-bottom: 0;
  }
`;

const ReportTitle = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 8px 0;
`;

const ReportMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const ReportTimestamp = styled.span`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

const ReportUseCase = styled.span`
  font-size: 12px;
  color: ${props => props.theme.colors.primary};
  background: ${props => props.theme.colors.primary}15;
  padding: 2px 8px;
  border-radius: 4px;
`;

const ReportSummary = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.5;
  margin: 0 0 12px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ReportActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  flex: 1;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s ease;

  &.view {
    background: ${props => props.theme.colors.primary};
    color: white;
    border: none;

    &:hover {
      background: ${props => props.theme.colors.primaryDark};
    }
  }

  &.download {
    background: white;
    color: ${props => props.theme.colors.text};
    border: 1px solid ${props => props.theme.colors.border};

    &:hover {
      background: ${props => props.theme.colors.background};
    }
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: ${props => props.theme.colors.textSecondary};

  svg {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.3;
  }

  p {
    font-size: 14px;
    margin: 0;
  }
`;

const ReportViewer: React.FC<ReportViewerProps> = ({ reports, onClose }) => {
    const toast = useToastContext();
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [showReportPanel, setShowReportPanel] = useState(false);

    const handleViewReport = (report: Report) => {
        setSelectedReport(report);
        setShowReportPanel(true);
    };

    const handleDownloadReport = async (report: Report, format: 'pdf' | 'markdown' | 'html') => {
        try {
            switch (format) {
                case 'pdf':
                    await generatePDF(report);
                    break;
                case 'markdown':
                    generateMarkdown(report);
                    break;
                case 'html':
                    generateHTML(report);
                    break;
            }
            toast.success('Report exported', `${report.title} exported as ${format.toUpperCase()}`);
        } catch (error) {
            toast.error('Export failed', 'Unable to export report');
        }
    };

    const generatePDF = async (report: Report) => {
        const pdf = new jsPDF();
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 20;
        let yPosition = margin;

        // Title
        pdf.setFontSize(20);
        pdf.setFont('helvetica', 'bold');
        pdf.text(report.title, margin, yPosition);
        yPosition += 15;

        // Timestamp
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(128, 128, 128);
        pdf.text(`Generated: ${new Date(report.timestamp).toLocaleString()}`, margin, yPosition);
        yPosition += 10;

        // Summary
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Executive Summary', margin, yPosition);
        yPosition += 8;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(11);
        const summaryLines = pdf.splitTextToSize(report.summary, pageWidth - 2 * margin);
        pdf.text(summaryLines, margin, yPosition);
        yPosition += summaryLines.length * 5 + 10;

        // Metrics
        if (report.metrics && report.metrics.length > 0) {
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(12);
            pdf.text('Key Metrics', margin, yPosition);
            yPosition += 8;

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(11);
            report.metrics.forEach(metric => {
                const metricText = `${metric.name}: ${metric.value}${metric.change ? ` (${metric.change})` : ''}`;
                pdf.text(metricText, margin, yPosition);
                yPosition += 6;

                // Check if we need a new page
                if (yPosition > pageHeight - margin) {
                    pdf.addPage();
                    yPosition = margin;
                }
            });
            yPosition += 5;
        }

        // Details
        report.details.forEach(detail => {
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(12);
            pdf.text(detail.section, margin, yPosition);
            yPosition += 8;

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(11);
            const detailLines = pdf.splitTextToSize(detail.content, pageWidth - 2 * margin);
            pdf.text(detailLines, margin, yPosition);
            yPosition += detailLines.length * 5 + 10;

            // Check if we need a new page
            if (yPosition > pageHeight - margin) {
                pdf.addPage();
                yPosition = margin;
            }
        });

        // Recommendations
        if (report.recommendations && report.recommendations.length > 0) {
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(12);
            pdf.text('Recommendations', margin, yPosition);
            yPosition += 8;

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(11);
            report.recommendations.forEach((rec, index) => {
                const recLines = pdf.splitTextToSize(`${index + 1}. ${rec}`, pageWidth - 2 * margin - 10);
                pdf.text(recLines, margin + 5, yPosition);
                yPosition += recLines.length * 5 + 3;

                // Check if we need a new page
                if (yPosition > pageHeight - margin) {
                    pdf.addPage();
                    yPosition = margin;
                }
            });
        }

        // Save the PDF
        pdf.save(`${report.id}.pdf`);
    };

    const generateMarkdown = (report: Report) => {
        let markdown = `# ${report.title}\n\n`;
        markdown += `*Generated: ${new Date(report.timestamp).toLocaleString()}*\n\n`;
        markdown += `## Executive Summary\n\n${report.summary}\n\n`;

        if (report.metrics && report.metrics.length > 0) {
            markdown += `## Key Metrics\n\n`;
            markdown += '| Metric | Value | Change |\n';
            markdown += '|--------|-------|--------|\n';
            report.metrics.forEach(metric => {
                markdown += `| ${metric.name} | ${metric.value} | ${metric.change || '-'} |\n`;
            });
            markdown += '\n';
        }

        report.details.forEach(detail => {
            markdown += `## ${detail.section}\n\n${detail.content}\n\n`;
        });

        if (report.recommendations && report.recommendations.length > 0) {
            markdown += `## Recommendations\n\n`;
            report.recommendations.forEach((rec, index) => {
                markdown += `${index + 1}. ${rec}\n`;
            });
        }

        // Download the markdown file
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${report.id}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const generateHTML = (report: Report) => {
        let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${report.title}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        h1 { color: #1a365d; }
        h2 { color: #2c5282; margin-top: 30px; }
        .timestamp { color: #666; font-style: italic; }
        .metrics-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .metrics-table th, .metrics-table td { 
            border: 1px solid #ddd; 
            padding: 8px; 
            text-align: left; 
        }
        .metrics-table th { background-color: #f5f5f5; }
        .recommendations { margin-left: 20px; }
        .section { margin: 20px 0; }
    </style>
</head>
<body>
    <h1>${report.title}</h1>
    <p class="timestamp">Generated: ${new Date(report.timestamp).toLocaleString()}</p>
    
    <div class="section">
        <h2>Executive Summary</h2>
        <p>${report.summary}</p>
    </div>`;

        if (report.metrics && report.metrics.length > 0) {
            html += `
    <div class="section">
        <h2>Key Metrics</h2>
        <table class="metrics-table">
            <thead>
                <tr>
                    <th>Metric</th>
                    <th>Value</th>
                    <th>Change</th>
                </tr>
            </thead>
            <tbody>`;

            report.metrics.forEach(metric => {
                html += `
                <tr>
                    <td>${metric.name}</td>
                    <td>${metric.value}</td>
                    <td>${metric.change || '-'}</td>
                </tr>`;
            });

            html += `
            </tbody>
        </table>
    </div>`;
        }

        report.details.forEach(detail => {
            html += `
    <div class="section">
        <h2>${detail.section}</h2>
        <p>${detail.content}</p>
    </div>`;
        });

        if (report.recommendations && report.recommendations.length > 0) {
            html += `
    <div class="section">
        <h2>Recommendations</h2>
        <ol class="recommendations">`;

            report.recommendations.forEach(rec => {
                html += `
            <li>${rec}</li>`;
            });

            html += `
        </ol>
    </div>`;
        }

        html += `
</body>
</html>`;

        // Download the HTML file
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${report.id}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const formatReportData = (report: Report): ReportData => ({
        title: report.title,
        summary: report.summary,
        details: report.details,
        metrics: report.metrics,
        recommendations: report.recommendations,
        timestamp: new Date(report.timestamp).toLocaleString()
    });

    return (
        <>
            <AnimatePresence>
                {reports.length > 0 && (
                    <ViewerContainer
                        initial={{ x: 400, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 400, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <ViewerHeader>
                            <HeaderTitle>
                                <FiFileText />
                                Reports ({reports.length})
                            </HeaderTitle>
                            {onClose && (
                                <CloseButton onClick={onClose}>
                                    <FiX size={18} />
                                </CloseButton>
                            )}
                        </ViewerHeader>

                        <ReportsList>
                            {reports.length === 0 ? (
                                <EmptyState>
                                    <FiFileText />
                                    <p>No reports available yet</p>
                                </EmptyState>
                            ) : (
                                reports.map((report, index) => (
                                    <ReportCard
                                        key={report.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <ReportTitle>{report.title}</ReportTitle>
                                        <ReportMeta>
                                            <ReportTimestamp>
                                                {new Date(report.timestamp).toLocaleDateString()}
                                            </ReportTimestamp>
                                            <ReportUseCase>{report.useCaseId}</ReportUseCase>
                                        </ReportMeta>
                                        <ReportSummary>{report.summary}</ReportSummary>
                                        <ReportActions>
                                            <ActionButton
                                                className="view"
                                                onClick={() => handleViewReport(report)}
                                            >
                                                <FiEye size={14} />
                                                View
                                            </ActionButton>
                                            <ActionButton
                                                className="download"
                                                onClick={() => handleDownloadReport(report, 'pdf')}
                                            >
                                                <FiDownload size={14} />
                                                Export
                                            </ActionButton>
                                        </ReportActions>
                                    </ReportCard>
                                ))
                            )}
                        </ReportsList>
                    </ViewerContainer>
                )}
            </AnimatePresence>

            {showReportPanel && selectedReport && (
                <ReportPanel
                    data={formatReportData(selectedReport)}
                    onClose={() => {
                        setShowReportPanel(false);
                        setSelectedReport(null);
                    }}
                    onDownload={(format) => handleDownloadReport(selectedReport, format)}
                />
            )}
        </>
    );
};

export default ReportViewer;