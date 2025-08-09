import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { FiDownload, FiFileText, FiCode, FiCopy, FiCheck } from 'react-icons/fi';
// Styled Components
const PanelOverlay = styled.div `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;
const PanelContainer = styled.div `
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  width: 800px;
  max-width: 90vw;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;
const PanelHeader = styled.div `
  padding: 16px 24px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
  }
  
  button {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: var(--slate-gray);
    
    &:hover {
      color: var(--charcoal-black);
    }
  }
`;
const PanelContent = styled.div `
  padding: 24px;
  overflow-y: auto;
  flex: 1;
`;
const ReportSummary = styled.div `
  margin-bottom: 24px;
  
  h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 8px;
  }
  
  p {
    color: var(--slate-gray);
    line-height: 1.6;
  }
`;
const ReportSection = styled.div `
  margin-bottom: 24px;
  
  h4 {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 8px;
    color: var(--deep-navy-blue);
  }
  
  p {
    color: var(--charcoal-black);
    line-height: 1.6;
    font-size: 14px;
  }
`;
const MetricsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;
const MetricCard = styled.div `
  background-color: var(--cool-white);
  border-radius: 8px;
  padding: 16px;
  
  .metric-name {
    font-size: 12px;
    color: var(--slate-gray);
    margin-bottom: 8px;
  }
  
  .metric-value {
    font-size: 24px;
    font-weight: 600;
    color: var(--deep-navy-blue);
    margin-bottom: 4px;
  }
  
  .metric-change {
    font-size: 12px;
    display: flex;
    align-items: center;
    
    &.up {
      color: var(--success-green);
    }
    
    &.down {
      color: var(--high-volume-red);
    }
    
    &.neutral {
      color: var(--slate-gray);
    }
  }
`;
const RecommendationsList = styled.ul `
  margin-bottom: 24px;
  padding-left: 20px;
  
  li {
    margin-bottom: 8px;
    color: var(--charcoal-black);
    line-height: 1.6;
    font-size: 14px;
  }
`;
const PanelFooter = styled.div `
  padding: 16px 24px;
  border-top: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  .timestamp {
    font-size: 12px;
    color: var(--slate-gray);
  }
`;
const DownloadOptions = styled.div `
  display: flex;
  gap: 8px;
`;
const DownloadButton = styled.button `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  
  &.pdf {
    background-color: var(--azure-blue);
    color: white;
    border: none;
    
    &:hover {
      background-color: #1a73e8;
    }
  }
  
  &.markdown, &.html {
    background-color: white;
    color: var(--deep-navy-blue);
    border: 1px solid #e0e0e0;
    
    &:hover {
      background-color: var(--cool-white);
    }
  }
`;
const CopyButton = styled.button `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  background-color: white;
  color: var(--deep-navy-blue);
  border: 1px solid #e0e0e0;
  cursor: pointer;
  
  &:hover {
    background-color: var(--cool-white);
  }
`;
// Component
const ReportPanel = ({ data, onClose, onDownload }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        // Create a simple text representation of the report
        const reportText = `
      ${data.title}
      
      Summary:
      ${data.summary}
      
      ${data.details.map(detail => `
        ${detail.section}:
        ${detail.content}
      `).join('\n')}
      
      ${data.recommendations ? `
        Recommendations:
        ${data.recommendations.map(rec => `- ${rec}`).join('\n')}
      ` : ''}
      
      Generated: ${data.timestamp}
    `;
        navigator.clipboard.writeText(reportText.trim());
        setCopied(true);
        setTimeout(() => {
            setCopied(false);
        }, 2000);
    };
    return (_jsx(PanelOverlay, { children: _jsxs(PanelContainer, { children: [_jsxs(PanelHeader, { children: [_jsx("h2", { children: data.title }), _jsx("button", { onClick: onClose, children: "\u00D7" })] }), _jsxs(PanelContent, { children: [_jsxs(ReportSummary, { children: [_jsx("h3", { children: "Executive Summary" }), _jsx("p", { children: data.summary })] }), data.metrics && data.metrics.length > 0 && (_jsx(MetricsGrid, { children: data.metrics.map((metric, index) => (_jsxs(MetricCard, { children: [_jsx("div", { className: "metric-name", children: metric.name }), _jsx("div", { className: "metric-value", children: metric.value }), metric.change && (_jsxs("div", { className: `metric-change ${metric.trend || 'neutral'}`, children: [metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→', " ", metric.change] }))] }, index))) })), data.details.map((detail, index) => (_jsxs(ReportSection, { children: [_jsx("h4", { children: detail.section }), _jsx("p", { children: detail.content })] }, index))), data.recommendations && data.recommendations.length > 0 && (_jsxs(_Fragment, { children: [_jsx("h4", { children: "Recommendations" }), _jsx(RecommendationsList, { children: data.recommendations.map((rec, index) => (_jsx("li", { children: rec }, index))) })] }))] }), _jsxs(PanelFooter, { children: [_jsxs("div", { className: "timestamp", children: ["Generated: ", data.timestamp] }), _jsxs(DownloadOptions, { children: [_jsxs(CopyButton, { onClick: handleCopy, children: [copied ? _jsx(FiCheck, {}) : _jsx(FiCopy, {}), copied ? 'Copied!' : 'Copy Report'] }), _jsxs(DownloadButton, { className: "pdf", onClick: () => onDownload('pdf'), children: [_jsx(FiDownload, {}), "PDF"] }), _jsxs(DownloadButton, { className: "markdown", onClick: () => onDownload('markdown'), children: [_jsx(FiCode, {}), "Markdown"] }), _jsxs(DownloadButton, { className: "html", onClick: () => onDownload('html'), children: [_jsx(FiFileText, {}), "HTML"] })] })] })] }) }));
};
export default ReportPanel;
