import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  FileText,
  FileSpreadsheet,
  FileJson,
  ChevronDown,
  Check,
  Loader
} from 'lucide-react';
import { exportService, ExportFormat, ExportOptions } from '../services/exportService';
import { useToast } from './Toast';

// Types
type ExtendedExportFormat = ExportFormat | 'excel' | 'json';

interface ExportButtonProps {
  data: any;
  filename?: string;
  title?: string;
  formats?: ExtendedExportFormat[];
  onExport?: (format: ExtendedExportFormat) => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
}

// Styled components
const Container = styled.div`
  position: relative;
  display: inline-block;
`;

const Button = styled.button<{ $variant: string; $size: string; $isOpen?: boolean }>`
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

const Dropdown = styled(motion.div)`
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

const FormatOption = styled(motion.button)`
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

const FormatIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  color: ${({ theme }) => theme.colors.primary};
`;

const FormatInfo = styled.div`
  flex: 1;
`;

const FormatName = styled.div`
  font-weight: 500;
  margin-bottom: 2px;
`;

const FormatDescription = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const LoadingOverlay = styled(motion.div)`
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

const LoadingCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
`;

const LoadingText = styled.div`
  font-size: 16px;
  color: ${({ theme }) => theme.colors.text};
`;

const SuccessIcon = styled(motion.div)`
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
const formatConfig: Record<ExtendedExportFormat, { name: string; description: string; icon: React.ReactNode }> = {
  pdf: {
    name: 'PDF Document',
    description: 'Best for printing and sharing',
    icon: <FileText size={18} />
  },
  xlsx: {
    name: 'Excel Spreadsheet',
    description: 'Best for data analysis',
    icon: <FileSpreadsheet size={18} />
  },
  excel: {
    name: 'Excel Spreadsheet',
    description: 'Best for data analysis',
    icon: <FileSpreadsheet size={18} />
  },
  csv: {
    name: 'CSV File',
    description: 'Simple, universal format',
    icon: <FileText size={18} />
  },
  json: {
    name: 'JSON File',
    description: 'For developers and APIs',
    icon: <FileJson size={18} />
  }
};

export const ExportButton: React.FC<ExportButtonProps> = ({
  data,
  filename = 'export',
  title = 'Export Data',
  formats = ['pdf', 'xlsx', 'csv'],
  onExport,
  disabled = false,
  variant = 'secondary',
  size = 'medium'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const { showToast } = useToast();
  
  const handleExport = async (format: ExtendedExportFormat) => {
    setIsOpen(false);
    setIsExporting(true);
    
    try {
      // Map 'excel' to 'xlsx' and 'json' to a custom handler
      let exportFormat: ExportFormat;
      if (format === 'excel') {
        exportFormat = 'xlsx';
      } else if (format === 'json') {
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
      } else {
        exportFormat = format as ExportFormat;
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
      
      const options: ExportOptions = {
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
    } catch (error) {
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
    } else {
      setIsOpen(!isOpen);
    }
  };
  
  return (
    <>
      <Container>
        <Button
          $variant={variant}
          $size={size}
          $isOpen={isOpen}
          onClick={handleButtonClick}
          disabled={disabled || isExporting}
        >
          <Download size={size === 'small' ? 16 : size === 'large' ? 20 : 18} />
          Export
          {formats.length > 1 && (
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown size={16} />
            </motion.div>
          )}
        </Button>
        
        <AnimatePresence>
          {isOpen && formats.length > 1 && (
            <Dropdown
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {formats.map((format) => (
                <FormatOption
                  key={format}
                  onClick={() => handleExport(format)}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <FormatIcon>
                    {formatConfig[format].icon}
                  </FormatIcon>
                  <FormatInfo>
                    <FormatName>{formatConfig[format].name}</FormatName>
                    <FormatDescription>{formatConfig[format].description}</FormatDescription>
                  </FormatInfo>
                </FormatOption>
              ))}
            </Dropdown>
          )}
        </AnimatePresence>
      </Container>
      
      <AnimatePresence>
        {isExporting && (
          <LoadingOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LoadingCard
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              {exportSuccess ? (
                <>
                  <SuccessIcon
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                  >
                    <Check size={32} />
                  </SuccessIcon>
                  <LoadingText>Export Complete!</LoadingText>
                </>
              ) : (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Loader size={32} />
                  </motion.div>
                  <LoadingText>Exporting data...</LoadingText>
                </>
              )}
            </LoadingCard>
          </LoadingOverlay>
        )}
      </AnimatePresence>
    </>
  );
};

// Specialized export buttons
export const ExportClaimsButton: React.FC<{
  claims: any[];
  variant?: 'primary' | 'secondary';
}> = ({ claims, variant = 'secondary' }) => {
  return (
    <ExportButton
      data={{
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
      }}
      filename="claims_report"
      title="Claims Report"
      formats={['pdf', 'excel', 'csv']}
      variant={variant}
    />
  );
};

export const ExportAnalyticsButton: React.FC<{
  data: any;
  chartElements?: HTMLElement[];
  variant?: 'primary' | 'secondary';
}> = ({ data, chartElements = [], variant = 'secondary' }) => {
  const exportData = {
    sections: [
      {
        type: 'summary' as const,
        title: 'Key Metrics',
        data: data.metrics || {}
      },
      ...chartElements.map((element, index) => ({
        type: 'chart' as const,
        data: {
          type: 'chart' as const,
          element,
          title: `Chart ${index + 1}`
        }
      })),
      ...(data.tables || []).map((table: any) => ({
        type: 'table' as const,
        title: table.title,
        data: table
      }))
    ]
  };
  
  return (
    <ExportButton
      data={exportData}
      filename="analytics_report"
      title="Analytics Report"
      formats={['pdf', 'excel']}
      variant={variant}
    />
  );
};