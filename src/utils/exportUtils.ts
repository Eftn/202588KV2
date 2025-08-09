import { utils, writeFile } from 'xlsx';

interface ExportData {
    [key: string]: any;
}

interface ExportOptions {
    filename: string;
    sheetName?: string;
    headers?: string[];
}

export const exportToXLSX = (data: ExportData[], options: ExportOptions) => {
    try {
        // Create a new workbook
        const wb = utils.book_new();

        // Convert data to worksheet
        const ws = utils.json_to_sheet(data);

        // Add custom headers if provided
        if (options.headers && options.headers.length > 0) {
            const headerRow = options.headers.reduce((acc, header, index) => {
                const col = utils.encode_col(index);
                acc[`${col}1`] = { v: header, t: 's' };
                return acc;
            }, {} as any);

            // Merge headers with existing data
            Object.keys(headerRow).forEach(key => {
                ws[key] = headerRow[key];
            });
        }

        // Auto-size columns
        const colWidths = Object.keys(data[0] || {}).map((key, index) => {
            const maxLength = Math.max(
                key.length,
                ...data.map(row => String(row[key] || '').length)
            );
            return { wch: Math.min(maxLength + 2, 50) };
        });
        ws['!cols'] = colWidths;

        // Add worksheet to workbook
        utils.book_append_sheet(wb, ws, options.sheetName || 'Sheet1');

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `${options.filename}_${timestamp}.xlsx`;

        // Write file
        writeFile(wb, filename);

        return { success: true, filename };
    } catch (error) {
        console.error('Error exporting to XLSX:', error);
        return { success: false, error: error.message };
    }
};

export const exportComplianceAuditData = (
    auditEvents: any[],
    filters?: { searchTerm?: string; state?: string }
) => {
    // Transform audit data for export
    const exportData = auditEvents.map(event => ({
        'Event ID': event.id,
        'Timestamp': new Date(event.timestamp).toLocaleString(),
        'User': event.user,
        'Action': event.action,
        'Resource': event.resource,
        'Type': event.type.charAt(0).toUpperCase() + event.type.slice(1),
        'Severity': event.severity.charAt(0).toUpperCase() + event.severity.slice(1),
        'State': event.state,
        'IP Address': event.ipAddress,
        'Details': event.details
    }));

    const filterInfo = filters ?
        `Filtered by: ${filters.searchTerm ? `Search: "${filters.searchTerm}"` : ''} ${filters.state && filters.state !== 'ALL' ? `State: ${filters.state}` : ''}`.trim()
        : '';

    return exportToXLSX(exportData, {
        filename: 'compliance_audit_trail',
        sheetName: 'Audit Events',
        headers: filterInfo ? [filterInfo, '', '', '', '', '', '', '', '', ''] : undefined
    });
};

export const exportStateComplianceData = (stateData: any[]) => {
    const exportData = stateData.map(state => ({
        'State Code': state.state,
        'State Name': state.name,
        'Compliance Score': `${state.score}%`,
        'Active Violations': state.violations,
        'Audits Completed': state.audits,
        'Risk Level': state.score >= 90 ? 'Low' : state.score >= 85 ? 'Medium' : 'High'
    }));

    return exportToXLSX(exportData, {
        filename: 'state_compliance_report',
        sheetName: 'State Compliance'
    });
};

export const exportComplianceTrendData = (trendData: any[]) => {
    const exportData = trendData.map(month => ({
        'Month': month.month,
        'Compliance Score': `${month.score.toFixed(1)}%`,
        'Violations': month.violations,
        'Trend': month.score > 90 ? 'Positive' : 'Needs Improvement'
    }));

    return exportToXLSX(exportData, {
        filename: 'compliance_trend_report',
        sheetName: 'Monthly Trend'
    });
};

export const exportViolationsByTypeData = (violationsData: any[]) => {
    const exportData = violationsData.map(violation => ({
        'Violation Type': violation.type,
        'Count': violation.count,
        'Percentage': `${violation.percentage}%`,
        'Priority': violation.percentage > 30 ? 'High' : violation.percentage > 20 ? 'Medium' : 'Low'
    }));

    return exportToXLSX(exportData, {
        filename: 'violations_by_type_report',
        sheetName: 'Violations Analysis'
    });
};

// Comprehensive compliance report with multiple sheets
export const exportFullComplianceReport = (data: {
    auditEvents: any[];
    stateCompliance: any[];
    complianceTrend: any[];
    violationsByType: any[];
    metrics: any[];
}) => {
    try {
        const wb = utils.book_new();

        // Summary sheet
        const summaryData = data.metrics.map(metric => ({
            'Metric': metric.label,
            'Current Value': metric.value,
            'Change': metric.change,
            'Status': metric.positive ? 'Improving' : 'Declining'
        }));
        const summaryWs = utils.json_to_sheet(summaryData);
        utils.book_append_sheet(wb, summaryWs, 'Summary');

        // State compliance sheet
        const stateData = data.stateCompliance.map(state => ({
            'State': state.name,
            'Score': `${state.score}%`,
            'Violations': state.violations,
            'Audits': state.audits
        }));
        const stateWs = utils.json_to_sheet(stateData);
        utils.book_append_sheet(wb, stateWs, 'State Compliance');

        // Trend sheet
        const trendData = data.complianceTrend.map(month => ({
            'Month': month.month,
            'Score': `${month.score.toFixed(1)}%`,
            'Violations': month.violations
        }));
        const trendWs = utils.json_to_sheet(trendData);
        utils.book_append_sheet(wb, trendWs, 'Monthly Trend');

        // Violations sheet
        const violationsData = data.violationsByType.map(v => ({
            'Type': v.type,
            'Count': v.count,
            'Percentage': `${v.percentage}%`
        }));
        const violationsWs = utils.json_to_sheet(violationsData);
        utils.book_append_sheet(wb, violationsWs, 'Violations');

        // Recent audit events (last 100)
        const recentEvents = data.auditEvents.slice(0, 100).map(event => ({
            'ID': event.id,
            'Date': new Date(event.timestamp).toLocaleDateString(),
            'Time': new Date(event.timestamp).toLocaleTimeString(),
            'User': event.user,
            'Action': event.action,
            'Type': event.type,
            'Severity': event.severity,
            'State': event.state
        }));
        const auditWs = utils.json_to_sheet(recentEvents);
        utils.book_append_sheet(wb, auditWs, 'Recent Audit Events');

        // Generate filename
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `compliance_full_report_${timestamp}.xlsx`;

        // Write file
        writeFile(wb, filename);

        return { success: true, filename };
    } catch (error) {
        console.error('Error exporting full report:', error);
        return { success: false, error: error.message };
    }
};