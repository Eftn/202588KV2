import React from 'react';
import styled from 'styled-components';
import { FiDownload } from 'react-icons/fi';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { kokaviyahsGuardDataService } from '../../../services/KokaviyahsGuardDataService';

const ExportButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background-color: #2196f3;
  color: white;
  border: none;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #1976d2;
  }

  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
`;

interface PDFExportProps {
    onExport: () => void;
    disabled?: boolean;
    label?: string;
    darkMode?: boolean;
}

export const PDFExport: React.FC<PDFExportProps> = ({
    onExport,
    disabled = false,
    label = 'Export to PDF',
    darkMode = false
}) => {
    const handleExport = async () => {
        console.log('[KokaviYAH\'sGuard] Generating PDF export...');
        
        try {
            // Get dashboard data
            const dashboardData = kokaviyahsGuardDataService.getAllDashboardData();
            
            // Create new PDF document
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });
            
            // Set document properties
            pdf.setProperties({
                title: 'Executive Dashboard Report',
                subject: 'Healthcare Claims Intelligence Platform',
                author: 'ClaimIQ',
                keywords: 'dashboard, claims, analytics',
                creator: 'ClaimIQ Executive Dashboard'
            });
            
            // Add header
            pdf.setFontSize(24);
            pdf.setTextColor(33, 150, 243); // Primary blue color
            pdf.text('Executive Dashboard Report', 20, 20);
            
            // Add date
            pdf.setFontSize(12);
            pdf.setTextColor(100, 100, 100);
            pdf.text(`Generated on: ${new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })}`, 20, 30);
            
            // Add a line separator
            pdf.setDrawColor(200, 200, 200);
            pdf.line(20, 35, 190, 35);
            
            let yPosition = 45;
            
            // Add Key Metrics Section
            pdf.setFontSize(18);
            pdf.setTextColor(0, 0, 0);
            pdf.text('Key Performance Metrics', 20, yPosition);
            yPosition += 10;
            
            // Add metrics
            if (dashboardData.metrics && dashboardData.metrics.length > 0) {
                pdf.setFontSize(12);
                dashboardData.metrics.forEach((metric, index) => {
                    // Metric label
                    pdf.setTextColor(60, 60, 60);
                    pdf.text(`${metric.label}:`, 25, yPosition);
                    
                    // Metric value
                    pdf.setTextColor(0, 0, 0);
                    pdf.setFont(undefined, 'bold');
                    pdf.text(String(metric.value), 80, yPosition);
                    pdf.setFont(undefined, 'normal');
                    
                    // Metric change
                    const changeColor = metric.positive ? [16, 185, 129] : [239, 68, 68];
                    pdf.setTextColor(changeColor[0], changeColor[1], changeColor[2]);
                    pdf.text(metric.change, 120, yPosition);
                    
                    yPosition += 8;
                });
            }
            
            // Add Denial Reasons Section
            yPosition += 10;
            pdf.setFontSize(18);
            pdf.setTextColor(0, 0, 0);
            pdf.text('Top Denial Reasons', 20, yPosition);
            yPosition += 10;
            
            if (dashboardData.denialReasons && dashboardData.denialReasons.length > 0) {
                pdf.setFontSize(11);
                
                // Create table header
                pdf.setFillColor(240, 240, 240);
                pdf.rect(20, yPosition - 5, 170, 8, 'F');
                pdf.setTextColor(0, 0, 0);
                pdf.text('Reason', 25, yPosition);
                pdf.text('Count', 120, yPosition);
                pdf.text('Percentage', 150, yPosition);
                yPosition += 10;
                
                // Add denial reasons
                dashboardData.denialReasons.slice(0, 5).forEach((reason, index) => {
                    pdf.setTextColor(60, 60, 60);
                    pdf.text(reason.reason, 25, yPosition);
                    pdf.text(String(reason.count), 120, yPosition);
                    pdf.text(`${reason.percentage}%`, 150, yPosition);
                    
                    // Add trend indicator
                    if (reason.trend === 'up') {
                        pdf.setTextColor(239, 68, 68); // Red for up
                        pdf.text('↑', 175, yPosition);
                    } else if (reason.trend === 'down') {
                        pdf.setTextColor(16, 185, 129); // Green for down
                        pdf.text('↓', 175, yPosition);
                    }
                    
                    yPosition += 8;
                });
            }
            
            // Add Revenue Summary Section
            yPosition += 10;
            pdf.setFontSize(18);
            pdf.setTextColor(0, 0, 0);
            pdf.text('Revenue Summary', 20, yPosition);
            yPosition += 10;
            
            if (dashboardData.revenueData && dashboardData.revenueData.length > 0) {
                const latestRevenue = dashboardData.revenueData[dashboardData.revenueData.length - 1];
                pdf.setFontSize(12);
                pdf.setTextColor(60, 60, 60);
                pdf.text(`Latest Month Revenue: `, 25, yPosition);
                pdf.setTextColor(0, 0, 0);
                pdf.setFont(undefined, 'bold');
                pdf.text(`$${(latestRevenue.revenue / 1000000).toFixed(2)}M`, 80, yPosition);
                pdf.setFont(undefined, 'normal');
                yPosition += 8;
                
                pdf.setTextColor(60, 60, 60);
                pdf.text(`Total Claims Processed: `, 25, yPosition);
                pdf.setTextColor(0, 0, 0);
                pdf.text(latestRevenue.claims.toLocaleString(), 80, yPosition);
                yPosition += 8;
                
                pdf.setTextColor(60, 60, 60);
                pdf.text(`Total Denials: `, 25, yPosition);
                pdf.setTextColor(0, 0, 0);
                pdf.text(latestRevenue.denials.toLocaleString(), 80, yPosition);
            }
            
            // Add footer
            const pageCount = (pdf as any).internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                (pdf as any).setPage(i);
                pdf.setFontSize(10);
                pdf.setTextColor(150, 150, 150);
                pdf.text(
                    `Page ${i} of ${pageCount}`,
                    pdf.internal.pageSize.width / 2,
                    pdf.internal.pageSize.height - 10,
                    { align: 'center' }
                );
                pdf.text(
                    'ClaimIQ - Healthcare Claims Intelligence Platform',
                    20,
                    pdf.internal.pageSize.height - 10
                );
            }
            
            // Try to capture dashboard screenshot if element exists
            const dashboardElement = document.querySelector('.dashboard-container');
            if (dashboardElement) {
                try {
                    // Add new page for screenshot
                    pdf.addPage();
                    pdf.setFontSize(18);
                    pdf.setTextColor(0, 0, 0);
                    pdf.text('Dashboard Screenshot', 20, 20);
                    
                    const canvas = await html2canvas(dashboardElement as HTMLElement, {
                        logging: false,
                        useCORS: true,
                        backgroundColor: darkMode ? '#1a1a2e' : '#ffffff'
                    } as any);
                    
                    const imgData = canvas.toDataURL('image/png');
                    const imgWidth = 170; // Max width on A4
                    const imgHeight = (canvas.height * imgWidth) / canvas.width;
                    
                    pdf.addImage(imgData, 'PNG', 20, 30, imgWidth, imgHeight);
                } catch (error) {
                    console.warn('[KokaviYAH\'sGuard] Could not capture dashboard screenshot:', error);
                }
            }
            
            // Save the PDF
            const filename = `executive-dashboard-${new Date().toISOString().split('T')[0]}.pdf`;
            pdf.save(filename);
            
            console.log('[KokaviYAH\'sGuard] PDF exported successfully:', filename);
            
            // Call the callback
            onExport();
            
        } catch (error) {
            console.error('[KokaviYAH\'sGuard] PDF export failed:', error);
            alert('Failed to generate PDF. Please try again.');
        }
    };

    return (
        <ExportButton onClick={handleExport} disabled={disabled}>
            <FiDownload />
            {label}
        </ExportButton>
    );
};