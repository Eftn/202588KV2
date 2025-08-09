import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiFileText,
  FiEdit3,
  FiEye,
  FiSave,
  FiSend,
  FiDownload,
  FiCopy,
  FiCheck,
  FiAlertCircle,
  FiRefreshCw,
  FiMaximize2,
  FiMinimize2
} from 'react-icons/fi';
import { useToastContext } from '../contexts/ToastContext';
import api from '../services/api';

interface AppealLetterEditorProps {
  appealId: string;
  claimId: string;
  patientName: string;
  providerName: string;
  payerName: string;
  denialReason: string;
  amount: number;
  onSave?: (content: string) => void;
  onSubmit?: (content: string) => void;
}

const EditorContainer = styled.div`
  display: flex;
  gap: 24px;
  height: 100%;
  min-height: 600px;
`;

const EditorPanel = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  overflow: hidden;
`;

const PanelHeader = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${props => props.theme.colors.background};
`;

const PanelTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PanelActions = styled.div`
  display: flex;
  gap: 8px;
`;

const IconButton = styled(motion.button)`
  background: transparent;
  border: 1px solid ${props => props.theme.colors.border};
  color: ${props => props.theme.colors.textSecondary};
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const EditorContent = styled.div`
  flex: 1;
  padding: 20px;
  overflow-y: auto;
`;

const TextEditor = styled.textarea`
  width: 100%;
  height: 100%;
  min-height: 400px;
  padding: 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  background: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const PreviewContent = styled.div`
  padding: 40px;
  font-family: 'Times New Roman', serif;
  font-size: 16px;
  line-height: 1.8;
  color: #000;
  background: white;
  min-height: 100%;
  box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.05);

  h1, h2, h3 {
    font-family: 'Arial', sans-serif;
    margin-bottom: 16px;
  }

  h1 {
    font-size: 24px;
    text-align: center;
    margin-bottom: 32px;
  }

  h2 {
    font-size: 20px;
    margin-top: 24px;
  }

  p {
    margin-bottom: 16px;
    text-align: justify;
  }

  .header {
    margin-bottom: 32px;
    
    .date {
      text-align: right;
      margin-bottom: 24px;
    }

    .recipient {
      margin-bottom: 16px;
    }
  }

  .footer {
    margin-top: 48px;
    
    .signature {
      margin-top: 48px;
      
      .line {
        border-bottom: 1px solid #000;
        width: 250px;
        margin-bottom: 8px;
      }
    }
  }
`;

const TemplateSelector = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
`;

const TemplateButton = styled(motion.button) <{ $active?: boolean }>`
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  background: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.surface};
  color: ${props => props.$active ? 'white' : props.theme.colors.text};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.background};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const ActionBar = styled.div`
  padding: 16px 20px;
  border-top: 1px solid ${props => props.theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${props => props.theme.colors.background};
`;

const ActionButton = styled(motion.button) <{ $variant?: 'primary' | 'secondary' | 'success' }>`
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  border: 2px solid transparent;

  ${props => {
    switch (props.$variant) {
      case 'primary':
        return `
          background: ${props.theme.colors.primary};
          color: white;
          &:hover {
            background: ${props.theme.colors.primaryDark};
          }
        `;
      case 'success':
        return `
          background: ${props.theme.colors.success};
          color: white;
          &:hover {
            background: ${props.theme.colors.success}dd;
          }
        `;
      default:
        return `
          background: ${props.theme.colors.surface};
          color: ${props.theme.colors.text};
          border-color: ${props.theme.colors.border};
          &:hover {
            background: ${props.theme.colors.background};
            border-color: ${props.theme.colors.primary};
          }
        `;
    }
  }}
`;

const StatusBar = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;

const SaveIndicator = styled(motion.div) <{ $saved?: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  color: ${props => props.$saved ? props.theme.colors.success : props.theme.colors.textSecondary};
`;

const templates = {
  standard: `[Date]

[Payer Name]
[Payer Address]

Re: Appeal for Claim #[CLAIM_ID]
Patient: [PATIENT_NAME]
Provider: [PROVIDER_NAME]
Date of Service: [DOS]
Amount in Dispute: $[AMOUNT]

Dear Appeals Review Team,

I am writing to formally appeal your denial of the above-referenced claim. After careful review of the denial reason provided, I believe this claim should be reconsidered for payment based on the following:

**Medical Necessity**
The services provided were medically necessary and appropriate for the patient's condition. [Provide specific details about the patient's diagnosis, symptoms, and why the treatment was necessary]

**Supporting Documentation**
Enclosed please find the following supporting documentation:
- Complete medical records for the date of service
- Physician's notes detailing the medical necessity
- Relevant test results and diagnostic reports
- Prior authorization (if applicable)

**Compliance with Coverage Guidelines**
The services rendered were in full compliance with your published coverage guidelines and medical policies. [Reference specific policy numbers and explain how the services meet the criteria]

**Conclusion**
Based on the medical necessity of the services provided and the supporting documentation enclosed, I respectfully request that you reverse your denial decision and approve payment for this claim.

Please contact me if you require any additional information. I look forward to your favorable reconsideration of this claim.

Sincerely,

[Your Name]
[Your Title]
[Contact Information]`,

  clinical: `[Date]

[Payer Name]
[Payer Address]

Re: Clinical Appeal - Claim #[CLAIM_ID]
Patient: [PATIENT_NAME]
Provider: [PROVIDER_NAME]
Denial Code: [DENIAL_CODE]

Dear Clinical Review Team,

This letter serves as a formal clinical appeal for the denial of services rendered to the above-named patient. The clinical evidence strongly supports the medical necessity of the treatment provided.

**Clinical Presentation**
[Detailed description of patient's clinical presentation, including symptoms, vital signs, and examination findings]

**Diagnostic Findings**
[List all relevant diagnostic test results with specific values and their clinical significance]

**Treatment Rationale**
The treatment plan was developed based on:
1. Evidence-based clinical guidelines
2. Patient-specific factors
3. Standard of care for this condition

**Clinical Outcomes**
[Describe the patient's response to treatment and any improvements noted]

**Peer-Reviewed Literature**
The treatment approach is supported by current medical literature:
- [Citation 1]
- [Citation 2]
- [Citation 3]

I am confident that upon clinical review, you will find the services provided were both medically necessary and appropriate. I am available for peer-to-peer review if needed.

Thank you for your reconsideration.

Respectfully,

[Physician Name]
[Medical License #]
[Contact Information]`,

  administrative: `[Date]

[Payer Name]
[Payer Address]

Re: Administrative Appeal - Claim #[CLAIM_ID]
Patient: [PATIENT_NAME]
Original Submission Date: [SUBMISSION_DATE]
Denial Reason: [DENIAL_REASON]

Dear Appeals Department,

I am submitting this administrative appeal to address the denial of the referenced claim. The denial appears to be based on administrative or technical issues rather than medical necessity.

**Issue Identification**
The claim was denied for: [Specific administrative reason]

**Correction/Clarification**
[Provide detailed explanation of why the denial was incorrect or what information was missing]

**Supporting Documentation**
Attached you will find:
- Corrected claim form
- Additional documentation as requested
- Proof of timely filing (if applicable)
- Prior authorization documentation (if applicable)

**Request for Reconsideration**
Given the administrative nature of this denial and the corrected information provided, I respectfully request that this claim be reprocessed for payment.

Please confirm receipt of this appeal and advise of any additional information needed.

Thank you for your attention to this matter.

Sincerely,

[Your Name]
[Your Title]
[Contact Information]`
};

export const AppealLetterEditor: React.FC<AppealLetterEditorProps> = ({
  appealId,
  claimId,
  patientName,
  providerName,
  payerName,
  denialReason,
  amount,
  onSave,
  onSubmit
}) => {
  const [content, setContent] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<keyof typeof templates>('standard');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToastContext();

  // Initialize with template
  useEffect(() => {
    const template = templates[selectedTemplate];
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const processedTemplate = template
      .replace('[Date]', today)
      .replace('[CLAIM_ID]', claimId)
      .replace('[PATIENT_NAME]', patientName)
      .replace('[PROVIDER_NAME]', providerName)
      .replace('[PAYER_NAME]', payerName)
      .replace('[DENIAL_REASON]', denialReason)
      .replace('[AMOUNT]', amount.toLocaleString());

    setContent(processedTemplate);
  }, [selectedTemplate, claimId, patientName, providerName, payerName, denialReason, amount]);

  // Auto-save functionality
  useEffect(() => {
    const saveTimer = setTimeout(() => {
      if (!isSaved && content) {
        handleSave();
      }
    }, 2000);

    return () => clearTimeout(saveTimer);
  }, [content, isSaved]);

  const handleContentChange = (value: string) => {
    setContent(value);
    setIsSaved(false);
  };

  const handleSave = async () => {
    try {
      await api.appeals.saveDraft(appealId, { content });
      setIsSaved(true);
      setLastSaved(new Date());
      if (onSave) onSave(content);
      toast.success('Draft saved', 'Your appeal letter has been saved');
    } catch (error) {
      toast.error('Save failed', 'Unable to save draft');
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await api.appeals.submitAppeal(appealId, {
        content,
        status: 'submitted'
      });

      if (onSubmit) onSubmit(content);
      toast.success('Appeal submitted', 'Your appeal has been sent to the payer');
    } catch (error) {
      toast.error('Submission failed', 'Unable to submit appeal');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(content);
    toast.success('Copied to clipboard', 'Appeal letter copied successfully');
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await api.appeals.downloadPDF(appealId, { content });
      // Handle PDF download
      toast.success('PDF downloaded', 'Appeal letter saved as PDF');
    } catch (error) {
      toast.error('Download failed', 'Unable to generate PDF');
    }
  };

  const handleAIEnhance = async () => {
    toast.info('Enhancing with AI...', 'Analyzing and improving your appeal letter');
    try {
      const enhanced = await api.appeals.enhanceWithAI(appealId, { content });
      setContent(enhanced.content);
      setIsSaved(false);
      toast.success('AI Enhancement complete', 'Your appeal has been enhanced');
    } catch (error) {
      toast.error('Enhancement failed', 'Unable to enhance appeal');
    }
  };

  const formatPreview = (text: string) => {
    // Convert markdown-style formatting to HTML
    return text
      .split('\n\n')
      .map(paragraph => {
        if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
          return `<h2>${paragraph.slice(2, -2)}</h2>`;
        }
        if (paragraph.startsWith('Re:')) {
          return `<p><strong>${paragraph}</strong></p>`;
        }
        if (paragraph.includes('[') && paragraph.includes(']')) {
          return `<p class="header">${paragraph}</p>`;
        }
        return `<p>${paragraph}</p>`;
      })
      .join('');
  };

  return (
    <EditorContainer style={{
      position: isFullscreen ? 'fixed' : 'relative',
      top: isFullscreen ? 0 : 'auto',
      left: isFullscreen ? 0 : 'auto',
      right: isFullscreen ? 0 : 'auto',
      bottom: isFullscreen ? 0 : 'auto',
      zIndex: isFullscreen ? 1000 : 'auto',
      background: isFullscreen ? 'rgba(0,0,0,0.9)' : 'transparent',
      padding: isFullscreen ? '20px' : 0
    }}>
      <EditorPanel>
        <PanelHeader>
          <PanelTitle>
            <FiEdit3 />
            Appeal Letter Editor
          </PanelTitle>
          <PanelActions>
            <IconButton
              onClick={handleAIEnhance}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Enhance with AI"
            >
              <FiRefreshCw />
            </IconButton>
            <IconButton
              onClick={() => setIsFullscreen(!isFullscreen)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
              {isFullscreen ? <FiMinimize2 /> : <FiMaximize2 />}
            </IconButton>
          </PanelActions>
        </PanelHeader>

        <EditorContent>
          <TemplateSelector>
            <TemplateButton
              $active={selectedTemplate === 'standard'}
              onClick={() => setSelectedTemplate('standard')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Standard Appeal
            </TemplateButton>
            <TemplateButton
              $active={selectedTemplate === 'clinical'}
              onClick={() => setSelectedTemplate('clinical')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Clinical Appeal
            </TemplateButton>
            <TemplateButton
              $active={selectedTemplate === 'administrative'}
              onClick={() => setSelectedTemplate('administrative')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Administrative Appeal
            </TemplateButton>
          </TemplateSelector>

          <TextEditor
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder="Start typing your appeal letter..."
          />
        </EditorContent>

        <ActionBar>
          <StatusBar>
            <SaveIndicator
              $saved={isSaved}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {isSaved ? <FiCheck /> : <FiAlertCircle />}
              {isSaved ? 'All changes saved' : 'Unsaved changes'}
            </SaveIndicator>
            {lastSaved && (
              <span>Last saved: {lastSaved.toLocaleTimeString()}</span>
            )}
          </StatusBar>

          <div style={{ display: 'flex', gap: '8px' }}>
            <ActionButton
              onClick={handleCopyToClipboard}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FiCopy />
              Copy
            </ActionButton>
            <ActionButton
              onClick={handleDownloadPDF}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FiDownload />
              Download PDF
            </ActionButton>
            <ActionButton
              $variant="primary"
              onClick={handleSave}
              disabled={isSaved}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FiSave />
              Save Draft
            </ActionButton>
          </div>
        </ActionBar>
      </EditorPanel>

      <EditorPanel>
        <PanelHeader>
          <PanelTitle>
            <FiEye />
            Preview
          </PanelTitle>
          <PanelActions>
            <ActionButton
              $variant="success"
              onClick={handleSubmit}
              disabled={isSubmitting || !content}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FiSend />
              {isSubmitting ? 'Submitting...' : 'Submit Appeal'}
            </ActionButton>
          </PanelActions>
        </PanelHeader>

        <EditorContent style={{ background: '#f5f5f5', padding: 0 }}>
          <PreviewContent
            dangerouslySetInnerHTML={{ __html: formatPreview(content) }}
          />
        </EditorContent>
      </EditorPanel>
    </EditorContainer>
  );
};

export default AppealLetterEditor;