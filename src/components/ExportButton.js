import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, FileText, FileSpreadsheet, FileJson, ChevronDown, Check, Loader } from 'lucide-react';
import { exportService } from '../services/exportService';
import { useToast } from './Toast';
// Styled components
const Container = styled.div `
  position: relative;
  display: inline-block;
`;
const Button = styled.button `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: ${({ $size }) => {
    switch ($size) {
        case 'small': return '6px 12px';
        case 'large': return '12px 24px';
        default: return '8px 16px';
    }
}};
  border-radius: ${({ $isOpen }) => $isOpen ? '8px 8px 0 0' : '8px'};
  font-size: ${({ $size }) => {
    switch ($size) {
        case 'small': return '13px';
        case 'large': return '16px';
        default: return '14px';
    }
}};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  
  ${({ theme, $variant }) => $variant === 'primary' ? `
    background: ${theme.colors.primary};
    color: white;
    border: none;
    
    &:hover:not(:disabled) {
      background: ${theme.colors.primaryDark};
      transform: translateY(-1px);
    }
  ` : `
    background: ${theme.colors.backgroundLight};
    color: ${theme.colors.text};
    border: 1px solid ${theme.colors.border};
    
    &:hover:not(:disabled) {
      background: ${theme.colors.border};
    }
  `}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
const Dropdown = styled(motion.div) `
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0 0 8px 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  overflow: hidden;
`;
const FormatOption = styled(motion.button) `
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  text-align: left;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
  
  &:not(:last-child) {
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }
`;
const FormatIcon = styled.div `
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  color: ${({ theme }) => theme.colors.primary};
`;
const FormatInfo = styled.div `
  flex: 1;
`;
const FormatName = styled.div `
  font-weight: 500;
  margin-bottom: 2px;
`;
const FormatDescription = styled.div `
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const LoadingOverlay = styled(motion.div) `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
`;
const LoadingCard = styled(motion.div) `
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
`;
const LoadingText = styled.div `
  font-size: 16px;
  color: ${({ theme }) => theme.colors.text};
`;
const SuccessIcon = styled(motion.div) `
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.success}20;
  color: ${({ theme }) => theme.colors.success};
  display: flex;
  align-items: center;
  justify-content: center;
`;
// Format configurations
const formatConfig = {
    pdf: {
        name: 'PDF Document',
        description: 'Best for printing and sharing',
        icon: _jsx(FileText, { size: 18 })
    },
    xlsx: {
        name: 'Excel Spreadsheet',
        description: 'Best for data analysis',
        icon: _jsx(FileSpreadsheet, { size: 18 })
    },
    excel: {
        name: 'Excel Spreadsheet',
        description: 'Best for data analysis',
        icon: _jsx(FileSpreadsheet, { size: 18 })
    },
    csv: {
        name: 'CSV File',
        description: 'Simple, universal format',
        icon: _jsx(FileText, { size: 18 })
    },
    json: {
        name: 'JSON File',
        description: 'For developers and APIs',
        icon: _jsx(FileJson, { size: 18 })
    }
};
export const ExportButton = ({ data, filename = 'export', title = 'Export Data', formats = ['pdf', 'xlsx', 'csv'], onExport, disabled = false, variant = 'secondary', size = 'medium' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [exportSuccess, setExportSuccess] = useState(false);
    const { showToast } = useToast();
    const handleExport = async (format) => {
        setIsOpen(false);
        setIsExporting(true);
        try {
            // Map 'excel' to 'xlsx' and 'json' to a custom handler
            let exportFormat;
            if (format === 'excel') {
                exportFormat = 'xlsx';
            }
            else if (format === 'json') {
                // Handle JSON export separately
                const jsonData = JSON.stringify(data, null, 2);
                const blob = new Blob([jsonData], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${filename}_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setExportSuccess(true);
                setTimeout(() => {
                    setExportSuccess(false);
                    setIsExporting(false);
                }, 2000);
                showToast({
                    type: 'success',
                    title: 'Export Successful',
                    message: `Successfully exported as JSON`
                });
                if (onExport) {
                    onExport(format);
                }
                return;
            }
            else {
                exportFormat = format;
            }
            const exportData = {
                title: title,
                headers: data.headers || [],
                rows: data.rows || [],
                metadata: {
                    generatedBy: 'ClaimIQ System',
                    generatedAt: new Date(),
                    filters: data.filters || {}
                }
            };
            const options = {
                format: exportFormat,
                filename: `${filename}_${new Date().toISOString().split('T')[0]}`,
                includeMetadata: true
            };
            const result = await exportService.export(exportData, options);
            if (!result.success) {
                throw new Error(result.message);
            }
            setExportSuccess(true);
            setTimeout(() => {
                setExportSuccess(false);
                setIsExporting(false);
            }, 2000);
            showToast({
                type: 'success',
                title: 'Export Successful',
                message: `Successfully exported as ${format.toUpperCase()}`
            });
            if (onExport) {
                onExport(format);
            }
        }
        catch (error) {
            setIsExporting(false);
            showToast({
                type: 'error',
                title: 'Export Failed',
                message: `Failed to export: ${error.message}`
            });
        }
    };
    const handleButtonClick = () => {
        if (formats.length === 1) {
            handleExport(formats[0]);
        }
        else {
            setIsOpen(!isOpen);
        }
    };
    return (_jsxs(_Fragment, { children: [_jsxs(Container, { children: [_jsxs(Button, { "$variant": variant, "$size": size, "$isOpen": isOpen, onClick: handleButtonClick, disabled: disabled || isExporting, children: [_jsx(Download, { size: size === 'small' ? 16 : size === 'large' ? 20 : 18 }), "Export", formats.length > 1 && (_jsx(motion.div, { animate: { rotate: isOpen ? 180 : 0 }, transition: { duration: 0.2 }, children: _jsx(ChevronDown, { size: 16 }) }))] }), _jsx(AnimatePresence, { children: isOpen && formats.length > 1 && (_jsx(Dropdown, { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, transition: { duration: 0.2 }, children: formats.map((format) => (_jsxs(FormatOption, { onClick: () => handleExport(format), whileHover: { x: 4 }, whileTap: { scale: 0.98 }, children: [_jsx(FormatIcon, { children: formatConfig[format].icon }), _jsxs(FormatInfo, { children: [_jsx(FormatName, { children: formatConfig[format].name }), _jsx(FormatDescription, { children: formatConfig[format].description })] })] }, format))) })) })] }), _jsx(AnimatePresence, { children: isExporting && (_jsx(LoadingOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, children: _jsx(LoadingCard, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, children: exportSuccess ? (_jsxs(_Fragment, { children: [_jsx(SuccessIcon, { initial: { scale: 0 }, animate: { scale: 1 }, transition: { type: 'spring', stiffness: 200 }, children: _jsx(Check, { size: 32 }) }), _jsx(LoadingText, { children: "Export Complete!" })] })) : (_jsxs(_Fragment, { children: [_jsx(motion.div, { animate: { rotate: 360 }, transition: { duration: 1, repeat: Infinity, ease: 'linear' }, children: _jsx(Loader, { size: 32 }) }), _jsx(LoadingText, { children: "Exporting data..." })] })) }) })) })] }));
};
// Specialized export buttons
export const ExportClaimsButton = ({ claims, variant = 'secondary' }) => {
    return (_jsx(ExportButton, { data: {
            headers: ['Claim ID', 'Patient', 'Provider', 'Amount', 'Status', 'Date'],
            rows: claims.map(claim => [
                claim.id,
                claim.patientName,
                claim.providerName,
                `$${claim.amount.toFixed(2)}`,
                claim.status,
                new Date(claim.date).toLocaleDateString()
            ]),
            summary: {
                'Total Claims': claims.length,
                'Total Amount': `$${claims.reduce((sum, c) => sum + c.amount, 0).toFixed(2)}`,
                'Approved': claims.filter(c => c.status === 'approved').length,
                'Denied': claims.filter(c => c.status === 'denied').length
            }
        }, filename: "claims_report", title: "Claims Report", formats: ['pdf', 'excel', 'csv'], variant: variant }));
};
export const ExportAnalyticsButton = ({ data, chartElements = [], variant = 'secondary' }) => {
    const exportData = {
        sections: [
            {
                type: 'summary',
                title: 'Key Metrics',
                data: data.metrics || {}
            },
            ...chartElements.map((element, index) => ({
                type: 'chart',
                data: {
                    type: 'chart',
                    element,
                    title: `Chart ${index + 1}`
                }
            })),
            ...(data.tables || []).map((table) => ({
                type: 'table',
                title: table.title,
                data: table
            }))
        ]
    };
    return (_jsx(ExportButton, { data: exportData, filename: "analytics_report", title: "Analytics Report", formats: ['pdf', 'excel'], variant: variant }));
};
