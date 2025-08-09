import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { FiUser, FiMail, FiPhone, FiBriefcase, FiMapPin, FiCalendar, FiEdit2, FiCamera, FiSave, FiX } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useToastContext } from '../contexts/ToastContext';
const ProfileContainer = styled.div `
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;
const ProfileHeader = styled.div `
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${({ theme }) => theme.shadows.sm};
  margin-bottom: 2rem;
  display: flex;
  align-items: center;
  gap: 2rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    text-align: center;
  }
`;
const AvatarSection = styled.div `
  position: relative;
`;
const Avatar = styled.div `
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary}, ${({ theme }) => theme.colors.accentBlue});
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  font-weight: 600;
  position: relative;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;
const AvatarUpload = styled.button `
  position: absolute;
  bottom: 0;
  right: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: 3px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: scale(1.1);
  }
  
  svg {
    font-size: 16px;
  }
`;
const ProfileInfo = styled.div `
  flex: 1;
  
  h1 {
    font-size: 2rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text};
    margin-bottom: 0.5rem;
  }
  
  p {
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: 1rem;
    margin-bottom: 0.25rem;
  }
`;
const ProfileStats = styled.div `
  display: flex;
  gap: 2rem;
  margin-top: 1rem;
  
  @media (max-width: 768px) {
    justify-content: center;
  }
`;
const Stat = styled.div `
  text-align: center;
  
  .value {
    font-size: 1.5rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.primary};
  }
  
  .label {
    font-size: 0.875rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;
const ProfileContent = styled.div `
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;
const Section = styled.div `
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${({ theme }) => theme.shadows.sm};
`;
const SectionHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  
  h2 {
    font-size: 1.25rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text};
  }
`;
const EditButton = styled.button `
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primary};
    color: white;
  }
  
  svg {
    font-size: 16px;
  }
`;
const InfoItem = styled.div `
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
  
  svg {
    font-size: 1.125rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;
const InfoLabel = styled.span `
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  min-width: 120px;
`;
const InfoValue = styled.span `
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.text};
  font-weight: 500;
`;
const Input = styled.input `
  flex: 1;
  padding: 0.5rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;
const ButtonGroup = styled.div `
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  justify-content: flex-end;
`;
const Button = styled.button `
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: ${({ theme, $variant }) => $variant === 'primary' ? theme.colors.primary : 'transparent'};
  color: ${({ theme, $variant }) => $variant === 'primary' ? 'white' : theme.colors.text};
  border: 1px solid ${({ theme, $variant }) => $variant === 'primary' ? theme.colors.primary : theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $variant }) => $variant === 'primary' ? theme.colors.primaryDark : theme.colors.backgroundDark};
  }
`;
const ActivityItem = styled.div `
  display: flex;
  align-items: start;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
`;
const ActivityIcon = styled.div `
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primary}10;
  color: ${({ theme }) => theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;
const ActivityContent = styled.div `
  flex: 1;
  
  .title {
    font-size: 0.875rem;
    color: ${({ theme }) => theme.colors.text};
    font-weight: 500;
    margin-bottom: 0.25rem;
  }
  
  .time {
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;
const Profile = () => {
    const { user } = useAuth();
    const toast = useToastContext();
    const [isEditingPersonal, setIsEditingPersonal] = useState(false);
    const [isEditingContact, setIsEditingContact] = useState(false);
    const [personalInfo, setPersonalInfo] = useState({
        name: user?.name || 'John Doe',
        role: user?.role || 'Administrator',
        department: user?.department || 'IT Administration',
        joinDate: 'January 15, 2023'
    });
    const [contactInfo, setContactInfo] = useState({
        email: user?.email || 'admin@claimiq.com',
        phone: '+1 (555) 123-4567',
        location: 'Chicago, IL'
    });
    const handleSavePersonal = () => {
        setIsEditingPersonal(false);
        toast.success('Profile Updated', 'Personal information has been saved');
    };
    const handleSaveContact = () => {
        setIsEditingContact(false);
        toast.success('Profile Updated', 'Contact information has been saved');
    };
    const handleAvatarUpload = () => {
        toast.info('Avatar Upload', 'This feature is coming soon');
    };
    const getInitials = (name) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };
    return (_jsxs(ProfileContainer, { children: [_jsxs(ProfileHeader, { children: [_jsxs(AvatarSection, { children: [_jsx(Avatar, { children: getInitials(personalInfo.name) }), _jsx(AvatarUpload, { onClick: handleAvatarUpload, children: _jsx(FiCamera, {}) })] }), _jsxs(ProfileInfo, { children: [_jsx("h1", { children: personalInfo.name }), _jsxs("p", { children: [personalInfo.role, " \u2022 ", personalInfo.department] }), _jsxs("p", { children: ["Member since ", personalInfo.joinDate] }), _jsxs(ProfileStats, { children: [_jsxs(Stat, { children: [_jsx("div", { className: "value", children: "847" }), _jsx("div", { className: "label", children: "Claims Processed" })] }), _jsxs(Stat, { children: [_jsx("div", { className: "value", children: "98.5%" }), _jsx("div", { className: "label", children: "Accuracy Rate" })] }), _jsxs(Stat, { children: [_jsx("div", { className: "value", children: "4.9" }), _jsx("div", { className: "label", children: "Performance Score" })] })] })] })] }), _jsxs(ProfileContent, { children: [_jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsx("h2", { children: "Personal Information" }), !isEditingPersonal && (_jsxs(EditButton, { onClick: () => setIsEditingPersonal(true), children: [_jsx(FiEdit2, {}), "Edit"] }))] }), _jsxs(InfoItem, { children: [_jsx(FiUser, {}), _jsx(InfoLabel, { children: "Full Name" }), isEditingPersonal ? (_jsx(Input, { value: personalInfo.name, onChange: (e) => setPersonalInfo({ ...personalInfo, name: e.target.value }) })) : (_jsx(InfoValue, { children: personalInfo.name }))] }), _jsxs(InfoItem, { children: [_jsx(FiBriefcase, {}), _jsx(InfoLabel, { children: "Role" }), _jsx(InfoValue, { children: personalInfo.role })] }), _jsxs(InfoItem, { children: [_jsx(FiBriefcase, {}), _jsx(InfoLabel, { children: "Department" }), isEditingPersonal ? (_jsx(Input, { value: personalInfo.department, onChange: (e) => setPersonalInfo({ ...personalInfo, department: e.target.value }) })) : (_jsx(InfoValue, { children: personalInfo.department }))] }), _jsxs(InfoItem, { children: [_jsx(FiCalendar, {}), _jsx(InfoLabel, { children: "Join Date" }), _jsx(InfoValue, { children: personalInfo.joinDate })] }), isEditingPersonal && (_jsxs(ButtonGroup, { children: [_jsxs(Button, { "$variant": "secondary", onClick: () => setIsEditingPersonal(false), children: [_jsx(FiX, {}), "Cancel"] }), _jsxs(Button, { "$variant": "primary", onClick: handleSavePersonal, children: [_jsx(FiSave, {}), "Save"] })] }))] }), _jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsx("h2", { children: "Contact Information" }), !isEditingContact && (_jsxs(EditButton, { onClick: () => setIsEditingContact(true), children: [_jsx(FiEdit2, {}), "Edit"] }))] }), _jsxs(InfoItem, { children: [_jsx(FiMail, {}), _jsx(InfoLabel, { children: "Email" }), isEditingContact ? (_jsx(Input, { type: "email", value: contactInfo.email, onChange: (e) => setContactInfo({ ...contactInfo, email: e.target.value }) })) : (_jsx(InfoValue, { children: contactInfo.email }))] }), _jsxs(InfoItem, { children: [_jsx(FiPhone, {}), _jsx(InfoLabel, { children: "Phone" }), isEditingContact ? (_jsx(Input, { type: "tel", value: contactInfo.phone, onChange: (e) => setContactInfo({ ...contactInfo, phone: e.target.value }) })) : (_jsx(InfoValue, { children: contactInfo.phone }))] }), _jsxs(InfoItem, { children: [_jsx(FiMapPin, {}), _jsx(InfoLabel, { children: "Location" }), isEditingContact ? (_jsx(Input, { value: contactInfo.location, onChange: (e) => setContactInfo({ ...contactInfo, location: e.target.value }) })) : (_jsx(InfoValue, { children: contactInfo.location }))] }), isEditingContact && (_jsxs(ButtonGroup, { children: [_jsxs(Button, { "$variant": "secondary", onClick: () => setIsEditingContact(false), children: [_jsx(FiX, {}), "Cancel"] }), _jsxs(Button, { "$variant": "primary", onClick: handleSaveContact, children: [_jsx(FiSave, {}), "Save"] })] }))] }), _jsxs(Section, { style: { gridColumn: '1 / -1' }, children: [_jsx(SectionHeader, { children: _jsx("h2", { children: "Recent Activity" }) }), _jsxs(ActivityItem, { children: [_jsx(ActivityIcon, { children: _jsx(FiBriefcase, {}) }), _jsxs(ActivityContent, { children: [_jsx("div", { className: "title", children: "Processed 23 claims in batch #4521" }), _jsx("div", { className: "time", children: "2 hours ago" })] })] }), _jsxs(ActivityItem, { children: [_jsx(ActivityIcon, { children: _jsx(FiUser, {}) }), _jsxs(ActivityContent, { children: [_jsx("div", { className: "title", children: "Updated profile information" }), _jsx("div", { className: "time", children: "Yesterday at 3:45 PM" })] })] }), _jsxs(ActivityItem, { children: [_jsx(ActivityIcon, { children: _jsx(FiBriefcase, {}) }), _jsxs(ActivityContent, { children: [_jsx("div", { className: "title", children: "Completed appeals review for case #8934" }), _jsx("div", { className: "time", children: "2 days ago" })] })] })] })] })] }));
};
export default Profile;
