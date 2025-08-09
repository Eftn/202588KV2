import { useState } from 'react';
import styled from 'styled-components';
import { FiDownload, FiFileText, FiCode, FiCopy, FiCheck } from 'react-icons/fi';

// Types
export interface ReportData {
  title: string;
  summary: string;
  details: {
    section: string;
    content: string;
  }[];
  metrics?: {
    name: string;
    value: string | number;
    change?: string | number;
    trend?: 'up' | 'down' | 'neutral';
  }[];
  recommendations?: string[];
  timestamp: string;
}

export interface ReportPanelProps {
  data: ReportData;
  onClose: () => void;
  onDownload: (format: 'pdf' | 'markdown' | 'html') => void;
}

// Styled Components
const PanelOverlay = styled.div`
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

const PanelContainer = styled.div`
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

const PanelHeader = styled.div`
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

const PanelContent = styled.div`
  padding: 24px;
  overflow-y: auto;
  flex: 1;
`;

const ReportSummary = styled.div`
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

const ReportSection = styled.div`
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

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const MetricCard = styled.div`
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

const RecommendationsList = styled.ul`
  margin-bottom: 24px;
  padding-left: 20px;
  
  li {
    margin-bottom: 8px;
    color: var(--charcoal-black);
    line-height: 1.6;
    font-size: 14px;
  }
`;

const PanelFooter = styled.div`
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

const DownloadOptions = styled.div`
  display: flex;
  gap: 8px;
`;

const DownloadButton = styled.button`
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

const CopyButton = styled.button`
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
const ReportPanel: React.FC<ReportPanelProps> = ({ data, onClose, onDownload }) => {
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
  
  return (
    <PanelOverlay>
      <PanelContainer>
        <PanelHeader>
          <h2>{data.title}</h2>
          <button onClick={onClose}>&times;</button>
        </PanelHeader>
        
        <PanelContent>
          <ReportSummary>
            <h3>Executive Summary</h3>
            <p>{data.summary}</p>
          </ReportSummary>
          
          {data.metrics && data.metrics.length > 0 && (
            <MetricsGrid>
              {data.metrics.map((metric, index) => (
                <MetricCard key={index}>
                  <div className="metric-name">{metric.name}</div>
                  <div className="metric-value">{metric.value}</div>
                  {metric.change && (
                    <div className={`metric-change ${metric.trend || 'neutral'}`}>
                      {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'} {metric.change}
                    </div>
                  )}
                </MetricCard>
              ))}
            </MetricsGrid>
          )}
          
          {data.details.map((detail, index) => (
            <ReportSection key={index}>
              <h4>{detail.section}</h4>
              <p>{detail.content}</p>
            </ReportSection>
          ))}
          
          {data.recommendations && data.recommendations.length > 0 && (
            <>
              <h4>Recommendations</h4>
              <RecommendationsList>
                {data.recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </RecommendationsList>
            </>
          )}
        </PanelContent>
        
        <PanelFooter>
          <div className="timestamp">Generated: {data.timestamp}</div>
          
          <DownloadOptions>
            <CopyButton onClick={handleCopy}>
              {copied ? <FiCheck /> : <FiCopy />}
              {copied ? 'Copied!' : 'Copy Report'}
            </CopyButton>
            
            <DownloadButton 
              className="pdf"
              onClick={() => onDownload('pdf')}
            >
              <FiDownload />
              PDF
            </DownloadButton>
            
            <DownloadButton 
              className="markdown"
              onClick={() => onDownload('markdown')}
            >
              <FiCode />
              Markdown
            </DownloadButton>
            
            <DownloadButton 
              className="html"
              onClick={() => onDownload('html')}
            >
              <FiFileText />
              HTML
            </DownloadButton>
          </DownloadOptions>
        </PanelFooter>
      </PanelContainer>
    </PanelOverlay>
  );
};

export default ReportPanel;