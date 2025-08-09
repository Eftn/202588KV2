import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
class ExportService {
    /**
     * Export data to the specified format
     * Overloaded to support both old and new signatures
     */
    async export(data, optionsOrFormat, filename) {
        // Handle new signature (data, format, filename)
        if (typeof optionsOrFormat === 'string') {
            const format = optionsOrFormat;
            // Handle different data formats
            if (Array.isArray(data)) {
                // Convert array data to ExportData format
                const headers = data.length > 0 ? Object.keys(data[0]) : [];
                const rows = data.map(item => headers.map(header => item[header]));
                return this.exportWithOptions({
                    title: filename || 'Export',
                    headers,
                    rows
                }, {
                    format: format === 'excel' ? 'xlsx' : format,
                    filename
                });
            }
            else if (data.sections) {
                // Handle PDF-specific format
                return this.exportPDFSections(data, filename || 'export');
            }
            else {
                // Assume it's already in ExportData format
                return this.exportWithOptions(data, {
                    format: format === 'excel' ? 'xlsx' : format,
                    filename
                });
            }
        }
        // Handle old signature (ExportData, ExportOptions)
        return this.exportWithOptions(data, optionsOrFormat);
    }
    async exportPDFSections(data, filename) {
        try {
            const pdf = new jsPDF({
                orientation: data.orientation || 'portrait',
                unit: 'mm',
                format: 'a4'
            });
            // Add title if provided
            if (data.title) {
                pdf.setFontSize(20);
                pdf.text(data.title, 14, 20);
            }
            let yPosition = 30;
            // Add subtitle if provided
            if (data.subtitle) {
                pdf.setFontSize(12);
                pdf.setTextColor(100);
                pdf.text(data.subtitle, 14, yPosition);
                yPosition += 10;
                pdf.setTextColor(0);
            }
            // Process sections
            if (data.sections) {
                for (const section of data.sections) {
                    if (section.type === 'text') {
                        pdf.setFontSize(14);
                        pdf.text(section.title, 14, yPosition);
                        yPosition += 8;
                        pdf.setFontSize(10);
                        const lines = pdf.splitTextToSize(section.data, 180);
                        pdf.text(lines, 14, yPosition);
                        yPosition += lines.length * 5 + 10;
                    }
                    else if (section.type === 'table' && section.data) {
                        pdf.setFontSize(14);
                        pdf.text(section.title, 14, yPosition);
                        yPosition += 8;
                        pdf.autoTable({
                            head: [section.data.headers],
                            body: section.data.rows,
                            startY: yPosition,
                            theme: 'grid'
                        });
                        yPosition = pdf.lastAutoTable.finalY + 10;
                    }
                    // Check if we need a new page
                    if (yPosition > 250) {
                        pdf.addPage();
                        yPosition = 20;
                    }
                }
            }
            pdf.save(`${filename}.pdf`);
            return {
                success: true,
                message: `Successfully exported as PDF`
            };
        }
        catch (error) {
            console.error('PDF export error:', error);
            return {
                success: false,
                message: `Failed to export PDF: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }
    async exportWithOptions(data, options) {
        try {
            const filename = options.filename || `${data.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}`;
            switch (options.format) {
                case 'pdf':
                    await this.exportToPDF(data, filename, options);
                    break;
                case 'xlsx':
                case 'excel':
                    await this.exportToXLSX(data, filename, options);
                    break;
                case 'csv':
                    await this.exportToCSV(data, filename);
                    break;
                case 'json':
                    await this.exportToJSON(data, filename);
                    break;
                default:
                    throw new Error(`Unsupported format: ${options.format}`);
            }
            return {
                success: true,
                message: `Successfully exported ${data.title} as ${options.format.toUpperCase()}`
            };
        }
        catch (error) {
            console.error('Export error:', error);
            return {
                success: false,
                message: `Failed to export: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }
    /**
     * Export data to PDF format
     */
    async exportToPDF(data, filename, options) {
        const pdf = new jsPDF({
            orientation: options.orientation || 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        // Add title
        pdf.setFontSize(20);
        pdf.text(data.title, 14, 20);
        // Add metadata if requested
        let yPosition = 30;
        if (options.includeMetadata && data.metadata) {
            pdf.setFontSize(10);
            pdf.setTextColor(100);
            if (data.metadata.generatedBy) {
                pdf.text(`Generated by: ${data.metadata.generatedBy}`, 14, yPosition);
                yPosition += 5;
            }
            if (data.metadata.generatedAt) {
                pdf.text(`Generated at: ${new Date(data.metadata.generatedAt).toLocaleString()}`, 14, yPosition);
                yPosition += 5;
            }
            if (data.metadata.filters && Object.keys(data.metadata.filters).length > 0) {
                pdf.text(`Filters: ${JSON.stringify(data.metadata.filters)}`, 14, yPosition);
                yPosition += 10;
            }
            pdf.setTextColor(0);
        }
        // Add table
        pdf.autoTable({
            head: [data.headers],
            body: data.rows,
            startY: yPosition,
            theme: 'grid',
            styles: {
                fontSize: 10,
                cellPadding: 3
            },
            headStyles: {
                fillColor: [0, 102, 204], // ClaimIQ primary color
                textColor: 255,
                fontStyle: 'bold'
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252] // Light background
            }
        });
        // Save the PDF
        pdf.save(`${filename}.pdf`);
    }
    /**
     * Export data to XLSX format
     */
    async exportToXLSX(data, filename, options) {
        const wb = XLSX.utils.book_new();
        // Create main data worksheet
        const wsData = [data.headers, ...data.rows];
        const ws = XLSX.utils.aoa_to_sheet(wsData);
        // Apply styling to header row
        const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const address = XLSX.utils.encode_col(C) + '1';
            if (!ws[address])
                continue;
            ws[address].s = {
                font: { bold: true, color: { rgb: 'FFFFFF' } },
                fill: { fgColor: { rgb: '0066CC' } },
                alignment: { horizontal: 'center' }
            };
        }
        // Auto-size columns
        const colWidths = data.headers.map((header, i) => {
            const columnData = [header, ...data.rows.map(row => row[i])];
            const maxLength = Math.max(...columnData.map(val => String(val).length));
            return { wch: Math.min(maxLength + 2, 50) };
        });
        ws['!cols'] = colWidths;
        XLSX.utils.book_append_sheet(wb, ws, 'Data');
        // Add metadata sheet if requested
        if (options.includeMetadata && data.metadata) {
            const metadataRows = [];
            if (data.metadata.generatedBy) {
                metadataRows.push(['Generated By', data.metadata.generatedBy]);
            }
            if (data.metadata.generatedAt) {
                metadataRows.push(['Generated At', new Date(data.metadata.generatedAt).toLocaleString()]);
            }
            if (data.metadata.filters) {
                Object.entries(data.metadata.filters).forEach(([key, value]) => {
                    metadataRows.push([`Filter: ${key}`, String(value)]);
                });
            }
            if (metadataRows.length > 0) {
                const wsMeta = XLSX.utils.aoa_to_sheet([['Property', 'Value'], ...metadataRows]);
                XLSX.utils.book_append_sheet(wb, wsMeta, 'Metadata');
            }
        }
        // Save the file
        XLSX.writeFile(wb, `${filename}.xlsx`);
    }
    /**
     * Export data to CSV format
     */
    async exportToCSV(data, filename) {
        const csvContent = [
            data.headers.join(','),
            ...data.rows.map(row => row.map(cell => {
                // Escape quotes and wrap in quotes if contains comma
                const cellStr = String(cell);
                if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
                    return `"${cellStr.replace(/"/g, '""')}"`;
                }
                return cellStr;
            }).join(','))
        ].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        saveAs(blob, `${filename}.csv`);
    }
    /**
     * Export data to JSON format
     */
    async exportToJSON(data, filename) {
        const jsonContent = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
        saveAs(blob, `${filename}.json`);
    }
    /**
     * Export chart as image
     */
    async exportChartAsImage(chartElement, filename) {
        try {
            const { default: html2canvas } = await import('html2canvas');
            const canvas = await html2canvas(chartElement);
            canvas.toBlob((blob) => {
                if (blob) {
                    saveAs(blob, `${filename}.png`);
                }
            });
            return {
                success: true,
                message: 'Chart exported successfully'
            };
        }
        catch (error) {
            console.error('Chart export error:', error);
            return {
                success: false,
                message: 'Failed to export chart'
            };
        }
    }
    /**
     * Generate sample data for testing
     */
    generateSampleData(type) {
        switch (type) {
            case 'claims':
                return {
                    title: 'Claims Processing Report',
                    headers: ['Claim ID', 'Patient', 'Provider', 'Amount', 'Status', 'Date'],
                    rows: Array.from({ length: 10 }, (_, i) => [
                        `CLM-${1000 + i}`,
                        `Patient ${i + 1}`,
                        `Provider ${Math.floor(i / 2) + 1}`,
                        `$${(Math.random() * 10000).toFixed(2)}`,
                        ['Approved', 'Denied', 'Pending'][i % 3],
                        new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
                    ]),
                    metadata: {
                        generatedBy: 'John Doe',
                        generatedAt: new Date(),
                        filters: { status: 'All', dateRange: 'Last 30 days' }
                    }
                };
            case 'appeals':
                return {
                    title: 'Appeals Management Report',
                    headers: ['Appeal ID', 'Claim ID', 'Type', 'Status', 'Success Rate', 'Submitted'],
                    rows: Array.from({ length: 8 }, (_, i) => [
                        `APL-${2000 + i}`,
                        `CLM-${1000 + Math.floor(Math.random() * 10)}`,
                        ['Medical Necessity', 'Prior Auth', 'Coverage'][i % 3],
                        ['In Progress', 'Approved', 'Denied'][i % 3],
                        `${(70 + Math.random() * 25).toFixed(1)}%`,
                        new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000).toLocaleDateString()
                    ]),
                    metadata: {
                        generatedBy: 'Sarah Johnson',
                        generatedAt: new Date(),
                        filters: { type: 'All', status: 'All' }
                    }
                };
            case 'analytics':
                return {
                    title: 'Analytics Summary Report',
                    headers: ['Metric', 'Current Value', 'Previous Value', 'Change', 'Trend'],
                    rows: [
                        ['Total Claims', '1,234', '1,156', '+6.7%', '↑'],
                        ['Approval Rate', '78.5%', '75.2%', '+3.3%', '↑'],
                        ['Avg Processing Time', '4.2 days', '5.1 days', '-17.6%', '↓'],
                        ['Revenue Impact', '$2.4M', '$2.1M', '+14.3%', '↑'],
                        ['AI Accuracy', '94.3%', '92.8%', '+1.5%', '↑']
                    ],
                    metadata: {
                        generatedBy: 'System',
                        generatedAt: new Date(),
                        filters: { period: 'Last 30 days' }
                    }
                };
            default:
                throw new Error(`Unknown data type: ${type}`);
        }
    }
}
export const exportService = new ExportService();
