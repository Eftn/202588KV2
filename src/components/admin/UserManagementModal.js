import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiUsers, FiUserPlus, FiEdit2, FiTrash2, FiSearch, FiFilter, FiShield, FiClock, FiActivity, FiCheck } from 'react-icons/fi';
import { useToastContext } from '../../contexts/ToastContext';
const ModalOverlay = styled(motion.div) `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;
const ModalContainer = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xl};
  max-width: 1200px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;
const ModalHeader = styled.div `
  padding: 24px 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}05 0%, ${props => props.theme.colors.accentCyan}05 100%);
`;
const ModalTitle = styled.h2 `
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const CloseButton = styled.button `
  background: none;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: 8px;
  border-radius: ${props => props.theme.borderRadius.md};
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
  }
`;
const ModalBody = styled.div `
  padding: 32px;
  overflow-y: auto;
  flex: 1;
`;
const ControlBar = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
`;
const SearchContainer = styled.div `
  position: relative;
  flex: 1;
  max-width: 400px;
`;
const SearchInput = styled.input `
  width: 100%;
  padding: 10px 16px 10px 40px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  background: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;
const SearchIcon = styled(FiSearch) `
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.theme.colors.textSecondary};
`;
const ActionButtons = styled.div `
  display: flex;
  gap: 12px;
`;
const Button = styled.button `
  padding: 10px 20px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  border: none;

  ${props => props.$variant === 'primary' ? `
    background: ${props.theme.colors.primary};
    color: white;
    &:hover {
      background: ${props.theme.colors.primaryDark};
      transform: translateY(-1px);
    }
  ` : `
    background: ${props.theme.colors.surface};
    color: ${props.theme.colors.text};
    border: 1px solid ${props.theme.colors.border};
    &:hover {
      background: ${props.theme.colors.background};
    }
  `}
`;
const UserTable = styled.table `
  width: 100%;
  border-collapse: collapse;
`;
const TableHeader = styled.thead `
  background: ${props => props.theme.colors.background};
  border-bottom: 2px solid ${props => props.theme.colors.border};
`;
const TableRow = styled.tr `
  border-bottom: 1px solid ${props => props.theme.colors.border}20;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background}50;
  }
`;
const TableHead = styled.th `
  padding: 12px 16px;
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const TableCell = styled.td `
  padding: 16px;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
`;
const UserInfo = styled.div `
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
const UserName = styled.div `
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const UserEmail = styled.div `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;
const StatusBadge = styled.span `
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  ${props => {
    switch (props.$status) {
        case 'active':
            return `
          background: ${props.theme.colors.success}20;
          color: ${props.theme.colors.success};
        `;
        case 'inactive':
            return `
          background: ${props.theme.colors.textSecondary}20;
          color: ${props.theme.colors.textSecondary};
        `;
        case 'suspended':
            return `
          background: ${props.theme.colors.errorRed}20;
          color: ${props.theme.colors.errorRed};
        `;
    }
}}
`;
const RoleBadge = styled.span `
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => props.theme.colors.primary}20;
  color: ${props => props.theme.colors.primary};
  text-transform: capitalize;
`;
const ActionButton = styled.button `
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};
  border-radius: ${props => props.theme.borderRadius.sm};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.primary};
  }
`;
const UserForm = styled.form `
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  background: ${props => props.theme.colors.background};
  padding: 24px;
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 24px;
`;
const FormGroup = styled.div `
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
const FormLabel = styled.label `
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const FormInput = styled.input `
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;
const FormSelect = styled.select `
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;
const ActivityHistory = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  margin-top: 24px;
`;
const ActivityItem = styled.div `
  display: flex;
  align-items: start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border}20;

  &:last-child {
    border-bottom: none;
  }
`;
const ActivityIcon = styled.div `
  width: 32px;
  height: 32px;
  background: ${props => props.theme.colors.primary}20;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
  flex-shrink: 0;
`;
const ActivityContent = styled.div `
  flex: 1;
`;
const ActivityTitle = styled.div `
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;
const ActivityTime = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;
export const UserManagementModal = ({ isOpen, onClose }) => {
    const toast = useToastContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    // Mock data - in real app, this would come from API
    const [users, setUsers] = useState([
        {
            id: '1',
            name: 'John Smith',
            email: 'john.smith@claimiq.com',
            role: 'executive',
            status: 'active',
            lastLogin: '2024-01-15 09:30:00',
            createdAt: '2023-06-15',
            department: 'Executive',
            permissions: ['view_all', 'edit_all', 'delete_all']
        },
        {
            id: '2',
            name: 'Sarah Johnson',
            email: 'sarah.johnson@claimiq.com',
            role: 'analyst',
            status: 'active',
            lastLogin: '2024-01-15 10:15:00',
            createdAt: '2023-08-20',
            department: 'Revenue Cycle',
            permissions: ['view_claims', 'edit_claims', 'view_reports']
        },
        {
            id: '3',
            name: 'Mike Davis',
            email: 'mike.davis@claimiq.com',
            role: 'nurse',
            status: 'active',
            lastLogin: '2024-01-15 08:45:00',
            createdAt: '2023-09-10',
            department: 'Clinical',
            permissions: ['view_appeals', 'edit_appeals', 'view_clinical']
        },
        {
            id: '4',
            name: 'Emily Chen',
            email: 'emily.chen@claimiq.com',
            role: 'compliance',
            status: 'inactive',
            lastLogin: '2024-01-10 14:20:00',
            createdAt: '2023-07-05',
            department: 'Compliance',
            permissions: ['view_audit', 'edit_audit', 'view_compliance']
        }
    ]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'analyst',
        department: '',
        status: 'active'
    });
    const filteredUsers = users.filter(user => user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase()));
    const handleAddUser = (e) => {
        e.preventDefault();
        const newUser = {
            id: Date.now().toString(),
            ...formData,
            lastLogin: 'Never',
            createdAt: new Date().toISOString().split('T')[0],
            permissions: getDefaultPermissions(formData.role)
        };
        setUsers([...users, newUser]);
        setFormData({
            name: '',
            email: '',
            role: 'analyst',
            department: '',
            status: 'active'
        });
        setShowAddForm(false);
        toast.success('User Added', `${formData.name} has been added successfully`);
    };
    const handleUpdateUser = (e) => {
        e.preventDefault();
        if (!editingUser)
            return;
        setUsers(users.map(user => user.id === editingUser.id
            ? { ...user, ...formData }
            : user));
        setEditingUser(null);
        setFormData({
            name: '',
            email: '',
            role: 'analyst',
            department: '',
            status: 'active'
        });
        toast.success('User Updated', `${formData.name} has been updated successfully`);
    };
    const handleDeleteUser = (userId) => {
        const user = users.find(u => u.id === userId);
        if (window.confirm(`Are you sure you want to delete ${user?.name}?`)) {
            setUsers(users.filter(u => u.id !== userId));
            toast.success('User Deleted', `${user?.name} has been removed`);
        }
    };
    const handleEditUser = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
            status: user.status
        });
        setShowAddForm(true);
    };
    const getDefaultPermissions = (role) => {
        switch (role) {
            case 'executive':
                return ['view_all', 'edit_all', 'delete_all'];
            case 'analyst':
                return ['view_claims', 'edit_claims', 'view_reports'];
            case 'nurse':
                return ['view_appeals', 'edit_appeals', 'view_clinical'];
            case 'compliance':
                return ['view_audit', 'edit_audit', 'view_compliance'];
            case 'admin':
                return ['view_all', 'edit_all', 'delete_all', 'manage_users'];
            default:
                return ['view_claims'];
        }
    };
    const getActivityHistory = (user) => [
        { icon: _jsx(FiCheck, {}), title: 'Logged in successfully', time: user.lastLogin },
        { icon: _jsx(FiEdit2, {}), title: 'Updated profile information', time: '2024-01-14 15:30:00' },
        { icon: _jsx(FiShield, {}), title: 'Password changed', time: '2024-01-10 09:15:00' },
        { icon: _jsx(FiActivity, {}), title: 'Accessed claims dashboard', time: '2024-01-09 14:20:00' }
    ];
    return (_jsx(AnimatePresence, { children: isOpen && (_jsx(ModalOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, children: _jsxs(ModalContainer, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, transition: { type: 'spring', damping: 25, stiffness: 300 }, onClick: (e) => e.stopPropagation(), children: [_jsxs(ModalHeader, { children: [_jsxs(ModalTitle, { children: [_jsx(FiUsers, {}), "User Management"] }), _jsx(CloseButton, { onClick: onClose, children: _jsx(FiX, { size: 20 }) })] }), _jsxs(ModalBody, { children: [_jsxs(ControlBar, { children: [_jsxs(SearchContainer, { children: [_jsx(SearchIcon, {}), _jsx(SearchInput, { type: "text", placeholder: "Search users by name, email, or role...", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value) })] }), _jsxs(ActionButtons, { children: [_jsxs(Button, { "$variant": "secondary", children: [_jsx(FiFilter, {}), "Filter"] }), _jsxs(Button, { "$variant": "primary", onClick: () => {
                                                    setShowAddForm(!showAddForm);
                                                    setEditingUser(null);
                                                    setFormData({
                                                        name: '',
                                                        email: '',
                                                        role: 'analyst',
                                                        department: '',
                                                        status: 'active'
                                                    });
                                                }, children: [_jsx(FiUserPlus, {}), "Add User"] })] })] }), showAddForm && (_jsxs(UserForm, { onSubmit: editingUser ? handleUpdateUser : handleAddUser, children: [_jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Full Name" }), _jsx(FormInput, { type: "text", value: formData.name, onChange: (e) => setFormData({ ...formData, name: e.target.value }), required: true })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Email Address" }), _jsx(FormInput, { type: "email", value: formData.email, onChange: (e) => setFormData({ ...formData, email: e.target.value }), required: true })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Role" }), _jsxs(FormSelect, { value: formData.role, onChange: (e) => setFormData({ ...formData, role: e.target.value }), children: [_jsx("option", { value: "executive", children: "Executive" }), _jsx("option", { value: "analyst", children: "RCM Analyst" }), _jsx("option", { value: "nurse", children: "Appeals Nurse" }), _jsx("option", { value: "compliance", children: "Compliance Officer" }), _jsx("option", { value: "admin", children: "Administrator" })] })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Department" }), _jsx(FormInput, { type: "text", value: formData.department, onChange: (e) => setFormData({ ...formData, department: e.target.value }), required: true })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Status" }), _jsxs(FormSelect, { value: formData.status, onChange: (e) => setFormData({ ...formData, status: e.target.value }), children: [_jsx("option", { value: "active", children: "Active" }), _jsx("option", { value: "inactive", children: "Inactive" }), _jsx("option", { value: "suspended", children: "Suspended" })] })] }), _jsxs(FormGroup, { style: { gridColumn: 'span 2', display: 'flex', flexDirection: 'row', gap: '12px', justifyContent: 'flex-end' }, children: [_jsx(Button, { type: "button", onClick: () => setShowAddForm(false), children: "Cancel" }), _jsx(Button, { type: "submit", "$variant": "primary", children: editingUser ? 'Update User' : 'Add User' })] })] })), _jsxs(UserTable, { children: [_jsx(TableHeader, { children: _jsxs("tr", { children: [_jsx(TableHead, { children: "User" }), _jsx(TableHead, { children: "Role" }), _jsx(TableHead, { children: "Status" }), _jsx(TableHead, { children: "Last Login" }), _jsx(TableHead, { children: "Actions" })] }) }), _jsx("tbody", { children: filteredUsers.map(user => (_jsxs(TableRow, { onClick: () => setSelectedUser(user), children: [_jsx(TableCell, { children: _jsxs(UserInfo, { children: [_jsx(UserName, { children: user.name }), _jsx(UserEmail, { children: user.email })] }) }), _jsx(TableCell, { children: _jsx(RoleBadge, { children: user.role }) }), _jsx(TableCell, { children: _jsx(StatusBadge, { "$status": user.status, children: user.status }) }), _jsx(TableCell, { children: _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiClock, { size: 14 }), user.lastLogin] }) }), _jsx(TableCell, { children: _jsxs("div", { style: { display: 'flex', gap: '8px' }, children: [_jsx(ActionButton, { onClick: (e) => {
                                                                    e.stopPropagation();
                                                                    handleEditUser(user);
                                                                }, children: _jsx(FiEdit2, { size: 16 }) }), _jsx(ActionButton, { onClick: (e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteUser(user.id);
                                                                }, children: _jsx(FiTrash2, { size: 16 }) })] }) })] }, user.id))) })] }), selectedUser && (_jsxs(ActivityHistory, { children: [_jsxs("h4", { style: { marginBottom: '20px' }, children: ["Activity History - ", selectedUser.name] }), getActivityHistory(selectedUser).map((activity, index) => (_jsxs(ActivityItem, { children: [_jsx(ActivityIcon, { children: activity.icon }), _jsxs(ActivityContent, { children: [_jsx(ActivityTitle, { children: activity.title }), _jsx(ActivityTime, { children: activity.time })] })] }, index)))] }))] })] }) })) }));
};
export default UserManagementModal;
