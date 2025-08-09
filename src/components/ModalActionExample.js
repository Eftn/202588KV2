import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Modal Action Registry Example
 * Demonstrates how to use the Modal Action Registry system
 */
import React, { useState } from 'react';
import styled from 'styled-components';
import { EnhancedCard } from './EnhancedCard';
import { modalActionRegistry } from '../services/modalActionRegistry';
import { FiPlus, FiEdit, FiTrash, FiSave } from 'react-icons/fi';
// Example: Register a custom modal configuration
const registerExampleModal = () => {
    modalActionRegistry.register('example-modal', {
        title: 'Example Modal',
        actions: [
            {
                label: 'Create New',
                endpoint: '/api/example/create',
                method: 'POST',
                icon: _jsx(FiPlus, {}),
                variant: 'primary',
                requiresConfirmation: false,
                auditLog: true,
                loadingMessage: 'Creating new item...',
                successMessage: 'Item created successfully'
            },
            {
                label: 'Edit',
                endpoint: '/api/example/{id}/edit',
                method: 'PUT',
                icon: _jsx(FiEdit, {}),
                variant: 'secondary',
                visible: (data) => !!data.id,
                loadingMessage: 'Updating item...',
                successMessage: 'Item updated successfully'
            },
            {
                label: 'Delete',
                endpoint: '/api/example/{id}/delete',
                method: 'DELETE',
                icon: _jsx(FiTrash, {}),
                variant: 'danger',
                requiresConfirmation: true,
                confirmationMessage: 'Are you sure you want to delete this item?',
                visible: (data) => !!data.id,
                auditLog: true,
                loadingMessage: 'Deleting item...',
                successMessage: 'Item deleted successfully'
            }
        ],
        enableAuditTrail: true,
        enableOptimisticUpdates: true
    });
};
// Styled Components
const Container = styled.div `
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
`;
const Title = styled.h1 `
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 32px;
`;
const Section = styled.div `
  margin-bottom: 48px;
`;
const SectionTitle = styled.h2 `
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
`;
const Grid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
`;
const CodeBlock = styled.pre `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  overflow-x: auto;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
`;
const Button = styled.button `
  padding: 10px 20px;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;
// Component
export const ModalActionExample = () => {
    const [exampleData, setExampleData] = useState({
        id: '123',
        name: 'Example Item',
        description: 'This is an example item for demonstration',
        status: 'active'
    });
    // Register the example modal on component mount
    React.useEffect(() => {
        registerExampleModal();
    }, []);
    const handleActionComplete = (action, result) => {
        console.log('Action completed:', action.label, result);
        // Update local state based on action
        if (action.label === 'Delete') {
            setExampleData({ ...exampleData, status: 'deleted' });
        }
    };
    const handleDynamicAction = () => {
        // Example of dynamically adding an action
        modalActionRegistry.addAction('example-modal', {
            label: 'Save Draft',
            endpoint: '/api/example/{id}/draft',
            method: 'POST',
            icon: _jsx(FiSave, {}),
            variant: 'secondary',
            loadingMessage: 'Saving draft...',
            successMessage: 'Draft saved'
        });
        // Force re-render to show new action
        setExampleData({ ...exampleData });
    };
    return (_jsxs(Container, { children: [_jsx(Title, { children: "Modal Action Registry Example" }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Basic Usage" }), _jsxs(Grid, { children: [_jsxs(EnhancedCard, { modalId: "example-modal", data: exampleData, title: "Example Card", onActionComplete: handleActionComplete, children: [_jsx("p", { children: "This card demonstrates the Modal Action Registry system." }), _jsx("p", { children: "The action buttons below are automatically generated from the registry." }), _jsx("br", {}), _jsxs("p", { children: [_jsx("strong", { children: "Item ID:" }), " ", exampleData.id] }), _jsxs("p", { children: [_jsx("strong", { children: "Status:" }), " ", exampleData.status] })] }), _jsxs(EnhancedCard, { modalId: "claim-detail", data: { id: '456', status: 'pending' }, title: "Claim Actions Example", children: [_jsx("p", { children: "This uses the pre-registered claim-detail modal configuration." }), _jsx("p", { children: "Notice how the actions are specific to claims processing." })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Dynamic Configuration" }), _jsx(Button, { onClick: handleDynamicAction, children: "Add Dynamic Action" }), _jsx("p", { style: { marginTop: '16px', color: '#666' }, children: "Click the button above to dynamically add a \"Save Draft\" action to the example modal." })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Usage Example" }), _jsx(CodeBlock, { children: `// Register a modal configuration
modalActionRegistry.register('my-modal', {
  title: 'My Modal',
  actions: [
    {
      label: 'Save',
      endpoint: '/api/items/{id}/save',
      method: 'POST',
      variant: 'primary',
      requiresConfirmation: false,
      auditLog: true,
      successMessage: 'Saved successfully'
    }
  ]
});

// Use in a component
<EnhancedCard
  modalId="my-modal"
  data={myData}
  onActionComplete={(action, result) => {
    console.log('Action completed:', action.label);
  }}
/>` })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Available Modal Configurations" }), _jsx(CodeBlock, { children: `Registered Modals:
${modalActionRegistry.getAllModals().map(id => `- ${id}`).join('\n')}` })] })] }));
};
export default ModalActionExample;
