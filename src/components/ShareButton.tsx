import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Share2,
  Mail,
  MessageSquare,
  Copy,
  Check,
  X,
  Send,
  Users
} from 'lucide-react';
import { shareService, ShareChannel, ShareContent } from '../services/shareService';
import { useToast } from './Toast';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';

// Types
interface ShareButtonProps {
  content: ShareContent;
  channels?: ShareChannel[];
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  onShare?: (channel: ShareChannel) => void;
  disabled?: boolean;
}

// Styled components
const Container = styled.div`
  position: relative;
  display: inline-block;
`;

const Button = styled.button<{ $variant: string; $size: string }>`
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
  border-radius: 8px;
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
  
  ${({ theme, $variant }) => {
    switch ($variant) {
      case 'primary':
        return `
          background: ${theme.colors.primary};
          color: white;
          border: none;
          
          &:hover:not(:disabled) {
            background: ${theme.colors.primaryDark};
            transform: translateY(-1px);
          }
        `;
      case 'ghost':
        return `
          background: transparent;
          color: ${theme.colors.text};
          border: none;
          
          &:hover:not(:disabled) {
            background: ${theme.colors.backgroundLight};
          }
        `;
      default:
        return `
          background: ${theme.colors.backgroundLight};
          color: ${theme.colors.text};
          border: 1px solid ${theme.colors.border};
          
          &:hover:not(:disabled) {
            background: ${theme.colors.border};
          }
        `;
    }
  }}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ShareModal = styled(motion.div)`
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
`;

const ModalContent = styled(motion.div)`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ModalTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const ModalBody = styled.div`
  padding: 24px;
  flex: 1;
  overflow-y: auto;
`;

const ShareOptions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const ShareOption = styled(motion.button)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const ShareIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
`;

const ShareLabel = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

const EmailForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

const Input = styled.input`
  padding: 10px 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 14px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const TextArea = styled.textarea`
  padding: 10px 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 14px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  resize: vertical;
  min-height: 100px;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const FormActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 8px;
`;

const SuccessMessage = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: ${({ theme }) => theme.colors.success}20;
  color: ${({ theme }) => theme.colors.success};
  border-radius: 8px;
  font-size: 14px;
`;

// Channel configurations
const channelConfig = {
  email: {
    name: 'Email',
    icon: <Mail />,
    color: '#EA4335'
  },
  slack: {
    name: 'Slack',
    icon: <MessageSquare />,
    color: '#4A154B'
  },
  teams: {
    name: 'Microsoft Teams',
    icon: <Users />,
    color: '#5059C9'
  },
  copy: {
    name: 'Copy Link',
    icon: <Copy />,
    color: '#6B7280'
  }
};

export const ShareButton: React.FC<ShareButtonProps> = ({
  content,
  channels = ['email', 'slack', 'copy'],
  variant = 'secondary',
  size = 'medium',
  onShare,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<ShareChannel | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [emailForm, setEmailForm] = useState({
    recipients: '',
    subject: `Shared: ${content.title}`,
    message: ''
  });
  const { showToast } = useToast();
  
  const handleShare = async (channel: ShareChannel) => {
    if (channel === 'email') {
      setSelectedChannel('email');
      return;
    }
    
    setIsSharing(true);
    
    try {
      await shareService.share(content, {
        channel,
        message: `Check out this ${content.title} from ClaimIQ`
      });
      
      setShareSuccess(true);
      setTimeout(() => {
        setShareSuccess(false);
        setIsOpen(false);
        setSelectedChannel(null);
      }, 2000);
      
      showToast({
        type: 'success',
        title: 'Shared Successfully',
        message: `Content shared via ${channelConfig[channel].name}`
      });
      
      if (onShare) {
        onShare(channel);
      }
    } catch (error) {
      setIsSharing(false);
      showToast({
        type: 'error',
        title: 'Share Failed',
        message: error.message || 'Failed to share content'
      });
    }
  };
  
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSharing(true);
    
    try {
      await shareService.share(content, {
        channel: 'email',
        recipients: emailForm.recipients.split(',').map(r => r.trim()),
        subject: emailForm.subject,
        message: emailForm.message
      });
      
      setShareSuccess(true);
      setTimeout(() => {
        setShareSuccess(false);
        setIsOpen(false);
        setSelectedChannel(null);
        setEmailForm({
          recipients: '',
          subject: `Shared: ${content.title}`,
          message: ''
        });
      }, 2000);
      
      showToast({
        type: 'success',
        title: 'Email Sent',
        message: 'Content shared via email'
      });
      
      if (onShare) {
        onShare('email');
      }
    } catch (error) {
      setIsSharing(false);
      showToast({
        type: 'error',
        title: 'Email Failed',
        message: error.message || 'Failed to send email'
      });
    }
  };
  
  return (
    <>
      <Container>
        <Button
          $variant={variant}
          $size={size}
          onClick={() => setIsOpen(true)}
          disabled={disabled}
        >
          <Share2 size={size === 'small' ? 16 : size === 'large' ? 20 : 18} />
          Share
        </Button>
      </Container>
      
      <AnimatePresence>
        {isOpen && (
          <ShareModal
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          >
            <ModalContent
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <ModalHeader>
                <ModalTitle>Share {content.title}</ModalTitle>
                <CloseButton onClick={() => {
                  setIsOpen(false);
                  setSelectedChannel(null);
                  setShareSuccess(false);
                }}>
                  <X size={20} />
                </CloseButton>
              </ModalHeader>
              
              <ModalBody>
                {shareSuccess ? (
                  <SuccessMessage
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Check size={24} />
                    Successfully shared!
                  </SuccessMessage>
                ) : selectedChannel === 'email' ? (
                  <EmailForm onSubmit={handleEmailSubmit}>
                    <FormField>
                      <Label>Recipients (comma-separated)</Label>
                      <Input
                        type="text"
                        value={emailForm.recipients}
                        onChange={(e) => setEmailForm({ ...emailForm, recipients: e.target.value })}
                        placeholder="email1@example.com, email2@example.com"
                        required
                      />
                    </FormField>
                    
                    <FormField>
                      <Label>Subject</Label>
                      <Input
                        type="text"
                        value={emailForm.subject}
                        onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                        required
                      />
                    </FormField>
                    
                    <FormField>
                      <Label>Message (optional)</Label>
                      <TextArea
                        value={emailForm.message}
                        onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })}
                        placeholder="Add a personal message..."
                      />
                    </FormField>
                    
                    <FormActions>
                      <Button
                        type="button"
                        $variant="secondary"
                        $size="medium"
                        onClick={() => setSelectedChannel(null)}
                      >
                        Back
                      </Button>
                      <Button
                        type="submit"
                        $variant="primary"
                        $size="medium"
                        disabled={isSharing || !emailForm.recipients}
                      >
                        <Send size={16} />
                        Send Email
                      </Button>
                    </FormActions>
                  </EmailForm>
                ) : (
                  <ShareOptions>
                    {channels.map((channel) => (
                      <ShareOption
                        key={channel}
                        onClick={() => handleShare(channel)}
                        disabled={isSharing}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <ShareIcon style={{ 
                          background: `${channelConfig[channel].color}20`,
                          color: channelConfig[channel].color
                        }}>
                          {channelConfig[channel].icon}
                        </ShareIcon>
                        <ShareLabel>{channelConfig[channel].name}</ShareLabel>
                      </ShareOption>
                    ))}
                  </ShareOptions>
                )}
              </ModalBody>
            </ModalContent>
          </ShareModal>
        )}
      </AnimatePresence>
    </>
  );
};

// Specialized share buttons
export const ShareClaimsButton: React.FC<{
  claims?: any[];
  variant?: 'primary' | 'secondary' | 'ghost';
}> = ({ claims, variant = 'secondary' }) => {
  // Use dynamic data if no claims provided
  const dynamicClaims = claims || kokaviyahsGuardDataService.getRCMData().claims;
  
  const content: ShareContent = {
    title: 'Claims Report',
    description: `${dynamicClaims.length} claims from ClaimIQ`,
    metadata: {
      'Total Claims': dynamicClaims.length,
      'Total Amount': `$${dynamicClaims.reduce((sum, c) => sum + c.amount, 0).toFixed(2)}`,
      'Date': new Date().toLocaleDateString(),
      'Denial Rate': `${((dynamicClaims.filter(c => c.status === 'denied').length / dynamicClaims.length) * 100).toFixed(1)}%`
    },
    url: window.location.href
  };
  
  return <ShareButton content={content} variant={variant} />;
};

export const ShareReportButton: React.FC<{
  reportTitle: string;
  reportData?: any;
  variant?: 'primary' | 'secondary' | 'ghost';
}> = ({ reportTitle, reportData, variant = 'secondary' }) => {
  // Use dynamic data if no report data provided
  const dynamicData = reportData || kokaviyahsGuardDataService.getAllDashboardData();
  
  const content: ShareContent = {
    title: reportTitle,
    description: 'Analytics report from ClaimIQ',
    metadata: dynamicData,
    url: window.location.href
  };
  
  return <ShareButton content={content} channels={['email', 'slack', 'teams', 'copy']} variant={variant} />;
};

// Dynamic Dashboard Share Button
export const ShareDashboardButton: React.FC<{
  dashboardType: 'executive' | 'rcm' | 'appeals' | 'compliance' | 'admin';
  variant?: 'primary' | 'secondary' | 'ghost';
}> = ({ dashboardType, variant = 'secondary' }) => {
  const [dashboardData, setDashboardData] = useState<any>(null);
  
  useEffect(() => {
    // Get initial data
    switch (dashboardType) {
      case 'executive':
        setDashboardData(kokaviyahsGuardDataService.getAllDashboardData());
        break;
      case 'rcm':
        setDashboardData(kokaviyahsGuardDataService.getRCMData());
        break;
      case 'appeals':
        setDashboardData(kokaviyahsGuardDataService.getAppealsData());
        break;
      case 'compliance':
        setDashboardData(kokaviyahsGuardDataService.getComplianceData());
        break;
      case 'admin':
        setDashboardData(kokaviyahsGuardDataService.getAdminData());
        break;
    }
    
    // Subscribe to updates
    let unsubscribe: () => void;
    switch (dashboardType) {
      case 'executive':
        unsubscribe = kokaviyahsGuardDataService.subscribeToAnalyticsData(setDashboardData);
        break;
      case 'rcm':
        unsubscribe = kokaviyahsGuardDataService.subscribeToRCMData(setDashboardData);
        break;
      case 'appeals':
        unsubscribe = kokaviyahsGuardDataService.subscribeToAppealsData(setDashboardData);
        break;
      case 'compliance':
        unsubscribe = kokaviyahsGuardDataService.subscribeToComplianceData(setDashboardData);
        break;
      case 'admin':
        unsubscribe = kokaviyahsGuardDataService.subscribeToAdminData(setDashboardData);
        break;
    }
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [dashboardType]);
  
  const content: ShareContent = {
    title: `${dashboardType.charAt(0).toUpperCase() + dashboardType.slice(1)} Dashboard`,
    description: `Real-time ${dashboardType} dashboard data from ClaimIQ`,
    metadata: dashboardData || {},
    url: window.location.href
  };
  
  return <ShareButton content={content} channels={['email', 'slack', 'teams', 'copy']} variant={variant} />;
};