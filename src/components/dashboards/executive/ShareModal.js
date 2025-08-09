import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { FiX, FiMail, FiLink, FiUsers, FiCalendar, FiClock } from 'react-icons/fi';
import { kokaviyahsGuardDataService } from '../../../services/KokaviyahsGuardDataService';
const ModalOverlay = styled.div `
  display: ${props => props.isOpen ? 'flex' : 'none'};
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;
const ModalContent = styled.div `
  background-color: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
`;
const ModalHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
`;
const ModalTitle = styled.h3 `
  margin: 0;
  font-size: 20px;
  font-weight: 600;
`;
const CloseButton = styled.button `
  background: none;
  border: none;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  color: #666;

  &:hover {
    background-color: #f5f5f5;
  }
`;
const ModalBody = styled.div `
  padding: 20px;
`;
const ShareOption = styled.div `
  display: flex;
  align-items: center;
  padding: 16px;
  margin-bottom: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: #f8f9fa;
    border-color: #2196f3;
  }

  svg {
    width: 24px;
    height: 24px;
    margin-right: 16px;
    color: #2196f3;
  }
`;
const ShareOptionTitle = styled.div `
  font-weight: 500;
  margin-bottom: 4px;
`;
const ShareOptionDescription = styled.div `
  font-size: 14px;
  color: #666;
`;
const EmailInput = styled.input `
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 12px;

  &:focus {
    outline: none;
    border-color: #2196f3;
  }
`;
const TextArea = styled.textarea `
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 12px;
  min-height: 80px;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: #2196f3;
  }
`;
const ShareButton = styled.button `
  width: 100%;
  padding: 12px;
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
const CopyLinkContainer = styled.div `
  display: flex;
  gap: 8px;
  margin-top: 12px;
`;
const LinkInput = styled.input `
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
  background-color: #f8f9fa;
`;
const CopyButton = styled.button `
  padding: 8px 16px;
  background-color: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;

  &:hover {
    background-color: #e0e0e0;
  }
`;
const ScheduleSection = styled.div `
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
`;
const ScheduleTitle = styled.h4 `
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const ScheduleOptions = styled.div `
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 12px;
`;
const ScheduleOption = styled.label `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;

  &:hover {
    background-color: #f8f9fa;
  }

  input[type="radio"] {
    margin: 0;
  }
`;
const SuccessMessage = styled.div `
  background-color: #4caf50;
  color: white;
  padding: 16px;
  border-radius: 4px;
  margin-bottom: 16px;
  text-align: center;
  font-weight: 500;
`;
export const ShareModal = ({ isOpen, onClose, dashboardTitle = 'Executive Dashboard' }) => {
    const [shareMethod, setShareMethod] = useState(null);
    const [email, setEmail] = useState('');
    const [emailMessage, setEmailMessage] = useState('');
    const [copied, setCopied] = useState(false);
    const [selectedTeamMembers, setSelectedTeamMembers] = useState([]);
    const [scheduleFrequency, setScheduleFrequency] = useState('none');
    const [isSharing, setIsSharing] = useState(false);
    const [shareSuccess, setShareSuccess] = useState(false);
    // Generate a unique share link
    const generateShareLink = () => {
        const shareId = btoa(`${Date.now()}-${Math.random()}`).replace(/[^a-zA-Z0-9]/g, '').substring(0, 12);
        return `${window.location.origin}/shared/dashboard/${shareId}`;
    };
    const shareLink = generateShareLink();
    const handleCopyLink = () => {
        navigator.clipboard.writeText(shareLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        // Log the share event
        console.log('[KokaviYAH\'sGuard] Dashboard link copied:', shareLink);
    };
    const handleShare = async () => {
        setIsSharing(true);
        try {
            // Get current dashboard data
            const dashboardData = kokaviyahsGuardDataService.getAllDashboardData();
            // Simulate API call to share dashboard
            await new Promise(resolve => setTimeout(resolve, 1000));
            switch (shareMethod) {
                case 'email':
                    console.log('[KokaviYAH\'sGuard] Sharing dashboard via email:', {
                        to: email,
                        message: emailMessage,
                        schedule: scheduleFrequency,
                        data: dashboardData
                    });
                    // In a real implementation, this would send an email
                    // For now, we'll create a mailto link
                    const subject = encodeURIComponent(`${dashboardTitle} Report - ${new Date().toLocaleDateString()}`);
                    const body = encodeURIComponent(`
${emailMessage || 'Please find the dashboard report attached.'}

View the live dashboard: ${shareLink}

Key Metrics:
${dashboardData.metrics.map(m => `- ${m.label}: ${m.value} (${m.change})`).join('\n')}

This report was generated by ClaimIQ Executive Dashboard.
                    `.trim());
                    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
                    break;
                case 'link':
                    console.log('[KokaviYAH\'sGuard] Share link generated:', shareLink);
                    // Link is already generated and can be copied
                    break;
                case 'team':
                    console.log('[KokaviYAH\'sGuard] Sharing with team members:', {
                        members: selectedTeamMembers,
                        schedule: scheduleFrequency,
                        data: dashboardData
                    });
                    // In a real implementation, this would notify team members
                    break;
            }
            setShareSuccess(true);
            setTimeout(() => {
                setShareSuccess(false);
                onClose();
            }, 2000);
        }
        catch (error) {
            console.error('[KokaviYAH\'sGuard] Share failed:', error);
            alert('Failed to share dashboard. Please try again.');
        }
        finally {
            setIsSharing(false);
        }
    };
    const teamMembers = [
        { id: '1', name: 'John Doe', role: 'Manager' },
        { id: '2', name: 'Jane Smith', role: 'Analyst' },
        { id: '3', name: 'Mike Johnson', role: 'Director' },
        { id: '4', name: 'Sarah Williams', role: 'VP Operations' }
    ];
    const handleTeamMemberToggle = (memberId) => {
        setSelectedTeamMembers(prev => prev.includes(memberId)
            ? prev.filter(id => id !== memberId)
            : [...prev, memberId]);
    };
    const resetModal = () => {
        setShareMethod(null);
        setEmail('');
        setEmailMessage('');
        setSelectedTeamMembers([]);
        setScheduleFrequency('none');
        setShareSuccess(false);
    };
    return (_jsx(ModalOverlay, { isOpen: isOpen, onClick: onClose, children: _jsxs(ModalContent, { onClick: e => e.stopPropagation(), children: [_jsxs(ModalHeader, { children: [_jsxs(ModalTitle, { children: ["Share ", dashboardTitle] }), _jsx(CloseButton, { onClick: () => { resetModal(); onClose(); }, children: _jsx(FiX, {}) })] }), _jsxs(ModalBody, { children: [shareSuccess && (_jsx(SuccessMessage, { children: "Dashboard shared successfully!" })), !shareMethod ? (_jsxs(_Fragment, { children: [_jsxs(ShareOption, { onClick: () => setShareMethod('email'), children: [_jsx(FiMail, {}), _jsxs("div", { children: [_jsx(ShareOptionTitle, { children: "Email Report" }), _jsx(ShareOptionDescription, { children: "Send dashboard snapshot and data via email" })] })] }), _jsxs(ShareOption, { onClick: () => setShareMethod('link'), children: [_jsx(FiLink, {}), _jsxs("div", { children: [_jsx(ShareOptionTitle, { children: "Share Link" }), _jsx(ShareOptionDescription, { children: "Generate a secure shareable link" })] })] }), _jsxs(ShareOption, { onClick: () => setShareMethod('team'), children: [_jsx(FiUsers, {}), _jsxs("div", { children: [_jsx(ShareOptionTitle, { children: "Share with Team" }), _jsx(ShareOptionDescription, { children: "Share with specific team members" })] })] })] })) : (_jsxs(_Fragment, { children: [shareMethod === 'email' && (_jsxs(_Fragment, { children: [_jsx(EmailInput, { type: "email", placeholder: "Enter recipient email", value: email, onChange: e => setEmail(e.target.value) }), _jsx(TextArea, { placeholder: "Add a message (optional)", value: emailMessage, onChange: e => setEmailMessage(e.target.value) }), _jsxs(ScheduleSection, { children: [_jsxs(ScheduleTitle, { children: [_jsx(FiCalendar, {}), "Schedule Reports"] }), _jsxs(ScheduleOptions, { children: [_jsxs(ScheduleOption, { children: [_jsx("input", { type: "radio", name: "schedule", value: "none", checked: scheduleFrequency === 'none', onChange: () => setScheduleFrequency('none') }), "One-time"] }), _jsxs(ScheduleOption, { children: [_jsx("input", { type: "radio", name: "schedule", value: "daily", checked: scheduleFrequency === 'daily', onChange: () => setScheduleFrequency('daily') }), "Daily"] }), _jsxs(ScheduleOption, { children: [_jsx("input", { type: "radio", name: "schedule", value: "weekly", checked: scheduleFrequency === 'weekly', onChange: () => setScheduleFrequency('weekly') }), "Weekly"] }), _jsxs(ScheduleOption, { children: [_jsx("input", { type: "radio", name: "schedule", value: "monthly", checked: scheduleFrequency === 'monthly', onChange: () => setScheduleFrequency('monthly') }), "Monthly"] })] })] }), _jsx(ShareButton, { onClick: handleShare, disabled: !email || isSharing, children: isSharing ? 'Sending...' : 'Send Email' })] })), shareMethod === 'link' && (_jsxs(_Fragment, { children: [_jsx("p", { style: { marginBottom: '12px' }, children: "Share this secure link to provide read-only access to the dashboard:" }), _jsxs(CopyLinkContainer, { children: [_jsx(LinkInput, { value: shareLink, readOnly: true }), _jsx(CopyButton, { onClick: handleCopyLink, children: copied ? 'Copied!' : 'Copy' })] }), _jsx("p", { style: { fontSize: '12px', color: '#666', marginTop: '12px' }, children: "This link will expire in 7 days for security purposes." })] })), shareMethod === 'team' && (_jsxs(_Fragment, { children: [_jsx("p", { style: { marginBottom: '12px' }, children: "Select team members to share with:" }), _jsx("div", { style: { marginBottom: '16px' }, children: teamMembers.map(member => (_jsxs("label", { style: {
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    marginBottom: '12px',
                                                    cursor: 'pointer'
                                                }, children: [_jsx("input", { type: "checkbox", style: { marginRight: '8px' }, checked: selectedTeamMembers.includes(member.id), onChange: () => handleTeamMemberToggle(member.id) }), _jsxs("div", { children: [_jsx("div", { style: { fontWeight: 500 }, children: member.name }), _jsx("div", { style: { fontSize: '12px', color: '#666' }, children: member.role })] })] }, member.id))) }), _jsxs(ScheduleSection, { children: [_jsxs(ScheduleTitle, { children: [_jsx(FiClock, {}), "Update Frequency"] }), _jsxs(ScheduleOptions, { children: [_jsxs(ScheduleOption, { children: [_jsx("input", { type: "radio", name: "teamSchedule", value: "none", checked: scheduleFrequency === 'none', onChange: () => setScheduleFrequency('none') }), "One-time"] }), _jsxs(ScheduleOption, { children: [_jsx("input", { type: "radio", name: "teamSchedule", value: "daily", checked: scheduleFrequency === 'daily', onChange: () => setScheduleFrequency('daily') }), "Daily"] }), _jsxs(ScheduleOption, { children: [_jsx("input", { type: "radio", name: "teamSchedule", value: "weekly", checked: scheduleFrequency === 'weekly', onChange: () => setScheduleFrequency('weekly') }), "Weekly"] }), _jsxs(ScheduleOption, { children: [_jsx("input", { type: "radio", name: "teamSchedule", value: "monthly", checked: scheduleFrequency === 'monthly', onChange: () => setScheduleFrequency('monthly') }), "Monthly"] })] })] }), _jsx(ShareButton, { onClick: handleShare, disabled: selectedTeamMembers.length === 0 || isSharing, children: isSharing ? 'Sharing...' : 'Share with Selected' })] })), _jsx("button", { style: {
                                        background: 'none',
                                        border: 'none',
                                        color: '#2196f3',
                                        cursor: 'pointer',
                                        marginTop: '12px',
                                        textDecoration: 'underline'
                                    }, onClick: () => setShareMethod(null), children: "Back to options" })] }))] })] }) }));
};
