import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Webhook, Plus, Edit2, Trash2, TestTube, Check, X, Copy, Eye, EyeOff } from 'lucide-react';
import { useWebhooks, WebhookEventType } from '../services/webhookService';
import { showToast } from './ErrorHandling';
import '../services/webhookApiService'; // Initialize webhook API service
// Styled Components
const Container = styled.div `
  padding: 24px;
`;
const Header = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;
const Title = styled.h2 `
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;
const AddButton = styled.button `
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;
const WebhookList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 16px;
`;
const WebhookCard = styled(motion.div) `
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 20px;
  position: relative;
`;
const WebhookHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
`;
const WebhookInfo = styled.div `
  flex: 1;
`;
const WebhookName = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px;
`;
const WebhookUrl = styled.div `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-family: monospace;
  word-break: break-all;
`;
const WebhookActions = styled.div `
  display: flex;
  gap: 8px;
`;
const ActionButton = styled.button `
  background: ${({ theme, $variant }) => {
    switch ($variant) {
        case 'danger': return theme.colors.error;
        case 'success': return theme.colors.success;
        default: return theme.colors.backgroundLight;
    }
}};
  color: ${({ theme, $variant }) => $variant ? 'white' : theme.colors.text};
  border: 1px solid ${({ theme, $variant }) => {
    switch ($variant) {
        case 'danger': return theme.colors.error;
        case 'success': return theme.colors.success;
        default: return theme.colors.border;
    }
}};
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
const StatusBadge = styled.span `
  background: ${({ theme, $active }) => $active ? theme.colors.success + '20' : theme.colors.error + '20'};
  color: ${({ theme, $active }) => $active ? theme.colors.success : theme.colors.error};
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
`;
const EventTags = styled.div `
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;
const EventTag = styled.span `
  background: ${({ theme }) => theme.colors.primary}20;
  color: ${({ theme }) => theme.colors.primary};
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
`;
const Stats = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;
const StatItem = styled.div `
  text-align: center;
`;
const StatValue = styled.div `
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;
const StatLabel = styled.div `
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: 4px;
`;
// Modal Components
const Modal = styled(motion.div) `
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  z-index: 1001;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
`;
const ModalOverlay = styled(motion.div) `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
`;
const ModalHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;
const ModalTitle = styled.h3 `
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;
const CloseButton = styled.button `
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;
const Form = styled.form `
  display: flex;
  flex-direction: column;
  gap: 20px;
`;
const FormGroup = styled.div `
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
const Label = styled.label `
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;
const Input = styled.input `
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;
const TextArea = styled.textarea `
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  min-height: 100px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;
const CheckboxGroup = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
`;
const CheckboxLabel = styled.label `
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
`;
const Checkbox = styled.input `
  width: 16px;
  height: 16px;
  cursor: pointer;
`;
const FormActions = styled.div `
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
`;
const SecretInput = styled.div `
  position: relative;
`;
const ToggleButton = styled.button `
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;
// Event type labels
const eventTypeLabels = {
    [WebhookEventType.CLAIM_CREATED]: 'Claim Created',
    [WebhookEventType.CLAIM_UPDATED]: 'Claim Updated',
    [WebhookEventType.CLAIM_APPROVED]: 'Claim Approved',
    [WebhookEventType.CLAIM_DENIED]: 'Claim Denied',
    [WebhookEventType.CLAIM_APPEALED]: 'Claim Appealed',
    [WebhookEventType.APPEAL_CREATED]: 'Appeal Created',
    [WebhookEventType.APPEAL_SUBMITTED]: 'Appeal Submitted',
    [WebhookEventType.APPEAL_APPROVED]: 'Appeal Approved',
    [WebhookEventType.APPEAL_DENIED]: 'Appeal Denied',
    [WebhookEventType.AGENT_ASSIGNED]: 'Agent Assigned',
    [WebhookEventType.AGENT_COMPLETED]: 'Agent Completed',
    [WebhookEventType.AGENT_PERFORMANCE_ALERT]: 'Agent Performance Alert',
    [WebhookEventType.SYSTEM_ALERT]: 'System Alert',
    [WebhookEventType.SYSTEM_ERROR]: 'System Error',
    [WebhookEventType.BATCH_COMPLETED]: 'Batch Completed',
    [WebhookEventType.AI_PREDICTION_GENERATED]: 'AI Prediction Generated',
    [WebhookEventType.AI_ANOMALY_DETECTED]: 'AI Anomaly Detected',
    [WebhookEventType.AI_INSIGHT_CREATED]: 'AI Insight Created',
    [WebhookEventType.REPORT_GENERATED]: 'Report Generated',
    [WebhookEventType.REPORT_SCHEDULED]: 'Report Scheduled',
    [WebhookEventType.RULE_TRIGGERED]: 'Rule Triggered',
    [WebhookEventType.RULE_CREATED]: 'Rule Created',
    [WebhookEventType.RULE_UPDATED]: 'Rule Updated'
};
// Webhook Configuration Component
export const WebhookConfiguration = () => {
    const { webhooks, createWebhook, updateWebhook, deleteWebhook, testWebhook } = useWebhooks();
    const [showModal, setShowModal] = useState(false);
    const [editingWebhook, setEditingWebhook] = useState(null);
    const [testingWebhooks, setTestingWebhooks] = useState(new Set());
    const [showSecret, setShowSecret] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        url: '',
        events: [],
        secret: '',
        active: true,
        headers: {}
    });
    const handleCreate = () => {
        setEditingWebhook(null);
        setFormData({
            name: '',
            url: '',
            events: [],
            secret: '',
            active: true,
            headers: {}
        });
        setShowModal(true);
    };
    const handleEdit = (webhook) => {
        setEditingWebhook(webhook);
        setFormData({
            name: webhook.name,
            url: webhook.url,
            events: webhook.events,
            secret: webhook.secret || '',
            active: webhook.active,
            headers: webhook.headers || {}
        });
        setShowModal(true);
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name || !formData.url || formData.events.length === 0) {
            showToast({
                type: 'error',
                title: 'Validation Error',
                message: 'Please fill in all required fields'
            });
            return;
        }
        try {
            new URL(formData.url);
        }
        catch {
            showToast({
                type: 'error',
                title: 'Invalid URL',
                message: 'Please enter a valid webhook URL'
            });
            return;
        }
        if (editingWebhook) {
            updateWebhook(editingWebhook.id, formData);
            showToast({
                type: 'success',
                title: 'Webhook Updated',
                message: 'Webhook configuration has been updated'
            });
        }
        else {
            createWebhook(formData);
            showToast({
                type: 'success',
                title: 'Webhook Created',
                message: 'New webhook has been created successfully'
            });
        }
        setShowModal(false);
    };
    const handleDelete = (webhook) => {
        if (confirm(`Are you sure you want to delete "${webhook.name}"?`)) {
            deleteWebhook(webhook.id);
            showToast({
                type: 'success',
                title: 'Webhook Deleted',
                message: 'Webhook has been deleted successfully'
            });
        }
    };
    const handleTest = async (webhook) => {
        setTestingWebhooks(prev => new Set(prev).add(webhook.id));
        try {
            const result = await testWebhook(webhook.id);
            if (result.success) {
                showToast({
                    type: 'success',
                    title: 'Test Successful',
                    message: `Webhook responded in ${result.responseTime}ms`
                });
            }
            else {
                showToast({
                    type: 'error',
                    title: 'Test Failed',
                    message: result.error || 'Unknown error occurred'
                });
            }
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'Test Failed',
                message: 'Failed to test webhook'
            });
        }
        finally {
            setTestingWebhooks(prev => {
                const next = new Set(prev);
                next.delete(webhook.id);
                return next;
            });
        }
    };
    const toggleEvent = (event) => {
        setFormData(prev => ({
            ...prev,
            events: prev.events.includes(event)
                ? prev.events.filter(e => e !== event)
                : [...prev.events, event]
        }));
    };
    const copySecret = () => {
        navigator.clipboard.writeText(formData.secret);
        showToast({
            type: 'success',
            title: 'Copied',
            message: 'Secret copied to clipboard'
        });
    };
    return (_jsxs(Container, { children: [_jsxs(Header, { children: [_jsx(Title, { children: "Webhook Configuration" }), _jsxs(AddButton, { onClick: handleCreate, children: [_jsx(Plus, { size: 16 }), "Add Webhook"] })] }), _jsx(WebhookList, { children: webhooks.length === 0 ? (_jsx(WebhookCard, { initial: { opacity: 0 }, animate: { opacity: 1 }, children: _jsxs("div", { style: { textAlign: 'center', padding: '40px' }, children: [_jsx(Webhook, { size: 48, style: { color: '#999', marginBottom: '16px' } }), _jsx("p", { style: { color: '#999', margin: 0 }, children: "No webhooks configured yet. Click \"Add Webhook\" to get started." })] }) })) : (webhooks.map(webhook => (_jsxs(WebhookCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 }, children: [_jsxs(WebhookHeader, { children: [_jsxs(WebhookInfo, { children: [_jsx(WebhookName, { children: webhook.name }), _jsx(WebhookUrl, { children: webhook.url })] }), _jsxs(WebhookActions, { children: [_jsx(StatusBadge, { "$active": webhook.active, children: webhook.active ? 'Active' : 'Inactive' }), _jsxs(ActionButton, { onClick: () => handleTest(webhook), disabled: testingWebhooks.has(webhook.id), children: [_jsx(TestTube, { size: 14 }), testingWebhooks.has(webhook.id) ? 'Testing...' : 'Test'] }), _jsxs(ActionButton, { onClick: () => handleEdit(webhook), children: [_jsx(Edit2, { size: 14 }), "Edit"] }), _jsxs(ActionButton, { "$variant": "danger", onClick: () => handleDelete(webhook), children: [_jsx(Trash2, { size: 14 }), "Delete"] })] })] }), _jsxs(EventTags, { children: [webhook.events.slice(0, 5).map(event => (_jsx(EventTag, { children: eventTypeLabels[event] }, event))), webhook.events.length > 5 && (_jsxs(EventTag, { children: ["+", webhook.events.length - 5, " more"] }))] }), webhook.stats && (_jsxs(Stats, { children: [_jsxs(StatItem, { children: [_jsx(StatValue, { children: webhook.stats.totalCalls }), _jsx(StatLabel, { children: "Total Calls" })] }), _jsxs(StatItem, { children: [_jsxs(StatValue, { children: [webhook.stats.totalCalls > 0
                                                    ? Math.round((webhook.stats.successfulCalls / webhook.stats.totalCalls) * 100)
                                                    : 0, "%"] }), _jsx(StatLabel, { children: "Success Rate" })] }), _jsxs(StatItem, { children: [_jsxs(StatValue, { children: [Math.round(webhook.stats.averageResponseTime), "ms"] }), _jsx(StatLabel, { children: "Avg Response Time" })] }), _jsxs(StatItem, { children: [_jsx(StatValue, { children: webhook.lastTriggered
                                                ? new Date(webhook.lastTriggered).toLocaleDateString()
                                                : 'Never' }), _jsx(StatLabel, { children: "Last Triggered" })] })] }))] }, webhook.id)))) }), _jsx(AnimatePresence, { children: showModal && (_jsxs(_Fragment, { children: [_jsx(ModalOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: () => setShowModal(false) }), _jsxs(Modal, { initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.9 }, children: [_jsxs(ModalHeader, { children: [_jsx(ModalTitle, { children: editingWebhook ? 'Edit Webhook' : 'Create Webhook' }), _jsx(CloseButton, { onClick: () => setShowModal(false), children: _jsx(X, { size: 20 }) })] }), _jsxs(Form, { onSubmit: handleSubmit, children: [_jsxs(FormGroup, { children: [_jsx(Label, { children: "Name *" }), _jsx(Input, { type: "text", value: formData.name, onChange: e => setFormData(prev => ({ ...prev, name: e.target.value })), placeholder: "My Webhook", required: true })] }), _jsxs(FormGroup, { children: [_jsx(Label, { children: "URL *" }), _jsx(Input, { type: "url", value: formData.url, onChange: e => setFormData(prev => ({ ...prev, url: e.target.value })), placeholder: "https://example.com/webhook", required: true })] }), _jsxs(FormGroup, { children: [_jsx(Label, { children: "Secret (optional)" }), _jsxs(SecretInput, { children: [_jsx(Input, { type: showSecret ? 'text' : 'password', value: formData.secret, onChange: e => setFormData(prev => ({ ...prev, secret: e.target.value })), placeholder: "Webhook secret for signature verification" }), _jsx(ToggleButton, { type: "button", onClick: () => setShowSecret(!showSecret), children: showSecret ? _jsx(EyeOff, { size: 16 }) : _jsx(Eye, { size: 16 }) }), formData.secret && (_jsx(ToggleButton, { type: "button", onClick: copySecret, style: { right: '40px' }, children: _jsx(Copy, { size: 16 }) }))] })] }), _jsxs(FormGroup, { children: [_jsx(Label, { children: "Events *" }), _jsx(CheckboxGroup, { children: Object.entries(eventTypeLabels).map(([event, label]) => (_jsxs(CheckboxLabel, { children: [_jsx(Checkbox, { type: "checkbox", checked: formData.events.includes(event), onChange: () => toggleEvent(event) }), label] }, event))) })] }), _jsx(FormGroup, { children: _jsxs(CheckboxLabel, { children: [_jsx(Checkbox, { type: "checkbox", checked: formData.active, onChange: e => setFormData(prev => ({ ...prev, active: e.target.checked })) }), "Active"] }) }), _jsxs(FormActions, { children: [_jsx(ActionButton, { type: "button", onClick: () => setShowModal(false), children: "Cancel" }), _jsxs(ActionButton, { type: "submit", "$variant": "success", children: [_jsx(Check, { size: 16 }), editingWebhook ? 'Update' : 'Create'] })] })] })] })] })) })] }));
};
