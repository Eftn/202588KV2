import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiEdit2, FiCheck, FiX } from 'react-icons/fi';
const CellContainer = styled.div `
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
  }
`;
const DisplayValue = styled.div `
  flex: 1;
  cursor: pointer;
  user-select: none;
`;
const EditIcon = styled(motion.div) `
  opacity: 0;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  transition: opacity 0.2s ease;

  ${CellContainer}:hover & {
    opacity: 1;
  }
`;
const InputContainer = styled(motion.div) `
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  background: ${props => props.theme.colors.surface};
  border: 2px solid ${props => props.theme.colors.primary};
  border-radius: 4px;
  padding: 0 8px;
  z-index: 10;
`;
const Input = styled.input `
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: inherit;
  font-family: inherit;
  color: ${props => props.theme.colors.text};
  padding: 4px 0;
`;
const Select = styled.select `
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: inherit;
  font-family: inherit;
  color: ${props => props.theme.colors.text};
  padding: 4px 0;
`;
const ActionButton = styled(motion.button) `
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  color: ${props => props.theme.colors.textSecondary};

  &:hover {
    background: ${props => props.theme.colors.background};
  }
`;
const ErrorMessage = styled(motion.div) `
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: ${props => props.theme.colors.errorRed};
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  margin-top: 4px;
  z-index: 11;
`;
export const EditableCell = ({ value, onSave, type = 'text', options = [], disabled = false, format, validate, placeholder }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);
    const inputRef = useRef(null);
    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            if (inputRef.current instanceof HTMLInputElement) {
                inputRef.current.select();
            }
        }
    }, [isEditing]);
    const handleEdit = () => {
        if (disabled)
            return;
        setIsEditing(true);
        setEditValue(value);
        setError(null);
    };
    const handleCancel = () => {
        setIsEditing(false);
        setEditValue(value);
        setError(null);
    };
    const handleSave = async () => {
        // Validate if validator provided
        if (validate) {
            const validationResult = validate(editValue);
            if (validationResult !== true) {
                setError(typeof validationResult === 'string' ? validationResult : 'Invalid value');
                return;
            }
        }
        setIsSaving(true);
        setError(null);
        try {
            await onSave(editValue);
            setIsEditing(false);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save');
        }
        finally {
            setIsSaving(false);
        }
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSave();
        }
        else if (e.key === 'Escape') {
            handleCancel();
        }
    };
    const displayValue = format ? format(value) : String(value);
    return (_jsx(CellContainer, { children: !isEditing ? (_jsxs(_Fragment, { children: [_jsx(DisplayValue, { onClick: handleEdit, children: displayValue || placeholder || '-' }), !disabled && (_jsx(EditIcon, { initial: { scale: 0.8 }, whileHover: { scale: 1 }, onClick: handleEdit, children: _jsx(FiEdit2, { size: 14 }) }))] })) : (_jsx(AnimatePresence, { children: _jsxs(InputContainer, { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.95 }, children: [type === 'select' ? (_jsx(Select, { ref: inputRef, value: String(editValue), onChange: (e) => setEditValue(e.target.value), onKeyDown: handleKeyDown, disabled: isSaving, children: options.map(option => (_jsx("option", { value: option.value, children: option.label }, option.value))) })) : (_jsx(Input, { ref: inputRef, type: type, value: String(editValue), onChange: (e) => setEditValue(type === 'number' ? Number(e.target.value) : e.target.value), onKeyDown: handleKeyDown, disabled: isSaving, placeholder: placeholder })), _jsx(ActionButton, { onClick: handleSave, disabled: isSaving, whileHover: { scale: 1.1 }, whileTap: { scale: 0.9 }, style: { color: '#10B981' }, children: _jsx(FiCheck, { size: 16 }) }), _jsx(ActionButton, { onClick: handleCancel, disabled: isSaving, whileHover: { scale: 1.1 }, whileTap: { scale: 0.9 }, style: { color: '#EF4444' }, children: _jsx(FiX, { size: 16 }) }), error && (_jsx(ErrorMessage, { initial: { opacity: 0, y: -4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, children: error }))] }) })) }));
};
const BulkEditContainer = styled(motion.div) `
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: ${props => props.theme.colors.primary}10;
  border: 1px solid ${props => props.theme.colors.primary}30;
  border-radius: 8px;
  margin-bottom: 16px;
`;
const BulkEditLabel = styled.span `
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;
const BulkEditInput = styled(Input) `
  max-width: 200px;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 4px;
  padding: 6px 12px;
`;
const BulkEditButton = styled(motion.button) `
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
export const BulkEdit = ({ selectedIds, field, onBulkUpdate, type = 'text', options = [] }) => {
    const [value, setValue] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const handleBulkUpdate = async () => {
        if (!value || selectedIds.length === 0)
            return;
        setIsUpdating(true);
        try {
            await onBulkUpdate(selectedIds, field, value);
            setValue('');
        }
        catch (error) {
            console.error('Bulk update failed:', error);
        }
        finally {
            setIsUpdating(false);
        }
    };
    if (selectedIds.length === 0)
        return null;
    return (_jsxs(BulkEditContainer, { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, children: [_jsxs(BulkEditLabel, { children: ["Update ", field, " for ", selectedIds.length, " selected items:"] }), type === 'select' ? (_jsxs(Select, { value: value, onChange: (e) => setValue(e.target.value), style: { maxWidth: '200px' }, children: [_jsx("option", { value: "", children: "Select..." }), options.map(option => (_jsx("option", { value: option.value, children: option.label }, option.value)))] })) : (_jsx(BulkEditInput, { type: type, value: value, onChange: (e) => setValue(e.target.value), placeholder: `Enter ${field}...` })), _jsxs(BulkEditButton, { onClick: handleBulkUpdate, disabled: !value || isUpdating, whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiCheck, {}), isUpdating ? 'Updating...' : 'Apply'] })] }));
};
