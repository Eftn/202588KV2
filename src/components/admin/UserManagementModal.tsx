import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiUsers,
  FiUserPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiFilter,
  FiMail,
  FiShield,
  FiClock,
  FiActivity,
  FiCheck,
  FiAlertCircle
} from 'react-icons/fi';
import { useToastContext } from '../../contexts/ToastContext';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'executive' | 'analyst' | 'nurse' | 'compliance' | 'admin';
  status: 'active' | 'inactive' | 'suspended';
  lastLogin: string;
  createdAt: string;
  department: string;
  permissions: string[];
}

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ModalOverlay = styled(motion.div)`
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

const ModalContainer = styled(motion.div)`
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

const ModalHeader = styled.div`
  padding: 24px 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}05 0%, ${props => props.theme.colors.accentCyan}05 100%);
`;

const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CloseButton = styled.button`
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

const ModalBody = styled.div`
  padding: 32px;
  overflow-y: auto;
  flex: 1;
`;

const ControlBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
`;

const SearchContainer = styled.div`
  position: relative;
  flex: 1;
  max-width: 400px;
`;

const SearchInput = styled.input`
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

const SearchIcon = styled(FiSearch)`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.theme.colors.textSecondary};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' }>`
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

const UserTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  background: ${props => props.theme.colors.background};
  border-bottom: 2px solid ${props => props.theme.colors.border};
`;

const TableRow = styled.tr`
  border-bottom: 1px solid ${props => props.theme.colors.border}20;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background}50;
  }
`;

const TableHead = styled.th`
  padding: 12px 16px;
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const TableCell = styled.td`
  padding: 16px;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
`;

const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const UserName = styled.div`
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const UserEmail = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;

const StatusBadge = styled.span<{ $status: 'active' | 'inactive' | 'suspended' }>`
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

const RoleBadge = styled.span`
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => props.theme.colors.primary}20;
  color: ${props => props.theme.colors.primary};
  text-transform: capitalize;
`;

const ActionButton = styled.button`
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

const UserForm = styled.form`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  background: ${props => props.theme.colors.background};
  padding: 24px;
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 24px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FormLabel = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const FormInput = styled.input`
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

const FormSelect = styled.select`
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

const ActivityHistory = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  margin-top: 24px;
`;

const ActivityItem = styled.div`
  display: flex;
  align-items: start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border}20;

  &:last-child {
    border-bottom: none;
  }
`;

const ActivityIcon = styled.div`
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

const ActivityContent = styled.div`
  flex: 1;
`;

const ActivityTitle = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const ActivityTime = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

export const UserManagementModal: React.FC<UserManagementModalProps> = ({ isOpen, onClose }) => {
  const toast = useToastContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Mock data - in real app, this would come from API
  const [users, setUsers] = useState<User[]>([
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
    role: 'analyst' as User['role'],
    department: '',
    status: 'active' as User['status']
  });

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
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

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    setUsers(users.map(user =>
      user.id === editingUser.id
        ? { ...user, ...formData }
        : user
    ));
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

  const handleDeleteUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (window.confirm(`Are you sure you want to delete ${user?.name}?`)) {
      setUsers(users.filter(u => u.id !== userId));
      toast.success('User Deleted', `${user?.name} has been removed`);
    }
  };

  const handleEditUser = (user: User) => {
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

  const getDefaultPermissions = (role: User['role']): string[] => {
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

  const getActivityHistory = (user: User) => [
    { icon: <FiCheck />, title: 'Logged in successfully', time: user.lastLogin },
    { icon: <FiEdit2 />, title: 'Updated profile information', time: '2024-01-14 15:30:00' },
    { icon: <FiShield />, title: 'Password changed', time: '2024-01-10 09:15:00' },
    { icon: <FiActivity />, title: 'Accessed claims dashboard', time: '2024-01-09 14:20:00' }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <ModalOverlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <ModalContainer
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader>
              <ModalTitle>
                <FiUsers />
                User Management
              </ModalTitle>
              <CloseButton onClick={onClose}>
                <FiX size={20} />
              </CloseButton>
            </ModalHeader>

            <ModalBody>
              <ControlBar>
                <SearchContainer>
                  <SearchIcon />
                  <SearchInput
                    type="text"
                    placeholder="Search users by name, email, or role..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </SearchContainer>
                <ActionButtons>
                  <Button $variant="secondary">
                    <FiFilter />
                    Filter
                  </Button>
                  <Button
                    $variant="primary"
                    onClick={() => {
                      setShowAddForm(!showAddForm);
                      setEditingUser(null);
                      setFormData({
                        name: '',
                        email: '',
                        role: 'analyst',
                        department: '',
                        status: 'active'
                      });
                    }}
                  >
                    <FiUserPlus />
                    Add User
                  </Button>
                </ActionButtons>
              </ControlBar>

              {showAddForm && (
                <UserForm onSubmit={editingUser ? handleUpdateUser : handleAddUser}>
                  <FormGroup>
                    <FormLabel>Full Name</FormLabel>
                    <FormInput
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </FormGroup>
                  <FormGroup>
                    <FormLabel>Email Address</FormLabel>
                    <FormInput
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </FormGroup>
                  <FormGroup>
                    <FormLabel>Role</FormLabel>
                    <FormSelect
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value as User['role'] })}
                    >
                      <option value="executive">Executive</option>
                      <option value="analyst">RCM Analyst</option>
                      <option value="nurse">Appeals Nurse</option>
                      <option value="compliance">Compliance Officer</option>
                      <option value="admin">Administrator</option>
                    </FormSelect>
                  </FormGroup>
                  <FormGroup>
                    <FormLabel>Department</FormLabel>
                    <FormInput
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      required
                    />
                  </FormGroup>
                  <FormGroup>
                    <FormLabel>Status</FormLabel>
                    <FormSelect
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as User['status'] })}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </FormSelect>
                  </FormGroup>
                  <FormGroup style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'row', gap: '12px', justifyContent: 'flex-end' }}>
                    <Button type="button" onClick={() => setShowAddForm(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" $variant="primary">
                      {editingUser ? 'Update User' : 'Add User'}
                    </Button>
                  </FormGroup>
                </UserForm>
              )}

              <UserTable>
                <TableHeader>
                  <tr>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Actions</TableHead>
                  </tr>
                </TableHeader>
                <tbody>
                  {filteredUsers.map(user => (
                    <TableRow key={user.id} onClick={() => setSelectedUser(user)}>
                      <TableCell>
                        <UserInfo>
                          <UserName>{user.name}</UserName>
                          <UserEmail>{user.email}</UserEmail>
                        </UserInfo>
                      </TableCell>
                      <TableCell>
                        <RoleBadge>{user.role}</RoleBadge>
                      </TableCell>
                      <TableCell>
                        <StatusBadge $status={user.status}>
                          {user.status}
                        </StatusBadge>
                      </TableCell>
                      <TableCell>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <FiClock size={14} />
                          {user.lastLogin}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <ActionButton
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditUser(user);
                            }}
                          >
                            <FiEdit2 size={16} />
                          </ActionButton>
                          <ActionButton
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteUser(user.id);
                            }}
                          >
                            <FiTrash2 size={16} />
                          </ActionButton>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </tbody>
              </UserTable>

              {selectedUser && (
                <ActivityHistory>
                  <h4 style={{ marginBottom: '20px' }}>Activity History - {selectedUser.name}</h4>
                  {getActivityHistory(selectedUser).map((activity, index) => (
                    <ActivityItem key={index}>
                      <ActivityIcon>{activity.icon}</ActivityIcon>
                      <ActivityContent>
                        <ActivityTitle>{activity.title}</ActivityTitle>
                        <ActivityTime>{activity.time}</ActivityTime>
                      </ActivityContent>
                    </ActivityItem>
                  ))}
                </ActivityHistory>
              )}
            </ModalBody>
          </ModalContainer>
        </ModalOverlay>
      )}
    </AnimatePresence>
  );
};

export default UserManagementModal;