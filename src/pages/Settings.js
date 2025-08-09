import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { FiUser, FiBell, FiLock, FiGlobe } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useToastContext } from '../contexts/ToastContext';
const SettingsContainer = styled.div `
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;
const SettingsHeader = styled.div `
  margin-bottom: 2rem;
  
  h1 {
    font-size: 2rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text};
    margin-bottom: 0.5rem;
  }
  
  p {
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: 1rem;
  }
`;
const SettingsGrid = styled.div `
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;
const SettingsSidebar = styled.div `
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 1rem;
  box-shadow: ${({ theme }) => theme.shadows.sm};
`;
const SidebarItem = styled.button `
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: none;
  background: ${({ $active, theme }) => $active ? theme.colors.primary + '10' : 'transparent'};
  color: ${({ $active, theme }) => $active ? theme.colors.primary : theme.colors.text};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.875rem;
  font-weight: ${({ $active }) => $active ? '500' : '400'};
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundDark};
  }
  
  svg {
    font-size: 1.125rem;
  }
`;
const SettingsContent = styled.div `
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${({ theme }) => theme.shadows.sm};
`;
const SettingsSection = styled.div `
  margin-bottom: 2rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;
const SectionTitle = styled.h2 `
  font-size: 1.25rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 1.5rem;
`;
const SettingItem = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
`;
const SettingInfo = styled.div `
  flex: 1;
  
  h3 {
    font-size: 0.875rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text};
    margin-bottom: 0.25rem;
  }
  
  p {
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;
const Toggle = styled.button `
  width: 48px;
  height: 24px;
  border-radius: 12px;
  border: none;
  background: ${({ $active, theme }) => $active ? theme.colors.primary : theme.colors.backgroundDark};
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &::after {
    content: '';
    position: absolute;
    top: 2px;
    left: ${({ $active }) => $active ? '26px' : '2px'};
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: white;
    transition: all 0.2s ease;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
`;
const Select = styled.select `
  padding: 0.5rem 1rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.875rem;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;
const SaveButton = styled.button `
  padding: 0.75rem 2rem;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
  }
`;
const Settings = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const { user, updateUser } = useAuth();
    const toast = useToastContext();
    // Settings state
    const [settings, setSettings] = useState({
        emailNotifications: true,
        pushNotifications: true,
        smsNotifications: false,
        darkMode: false,
        language: 'en',
        timezone: 'America/Chicago',
        twoFactorAuth: false,
        sessionTimeout: '30'
    });
    const handleToggle = (setting) => {
        setSettings(prev => ({
            ...prev,
            [setting]: !prev[setting]
        }));
    };
    const handleSelectChange = (setting, value) => {
        setSettings(prev => ({
            ...prev,
            [setting]: value
        }));
    };
    const handleSave = () => {
        // In a real app, this would save to backend
        toast.success('Settings Saved', 'Your preferences have been updated successfully');
    };
    const renderContent = () => {
        switch (activeTab) {
            case 'profile':
                return (_jsxs(_Fragment, { children: [_jsx(SectionTitle, { children: "Profile Settings" }), _jsxs(SettingsSection, { children: [_jsx(SettingItem, { children: _jsxs(SettingInfo, { children: [_jsx("h3", { children: "Display Name" }), _jsx("p", { children: user?.name || 'John Doe' })] }) }), _jsx(SettingItem, { children: _jsxs(SettingInfo, { children: [_jsx("h3", { children: "Email Address" }), _jsx("p", { children: user?.email || 'admin@claimiq.com' })] }) }), _jsx(SettingItem, { children: _jsxs(SettingInfo, { children: [_jsx("h3", { children: "Department" }), _jsx("p", { children: user?.department || 'IT Administration' })] }) }), _jsx(SettingItem, { children: _jsxs(SettingInfo, { children: [_jsx("h3", { children: "Role" }), _jsx("p", { children: user?.role || 'Administrator' })] }) })] })] }));
            case 'notifications':
                return (_jsxs(_Fragment, { children: [_jsx(SectionTitle, { children: "Notification Preferences" }), _jsxs(SettingsSection, { children: [_jsxs(SettingItem, { children: [_jsxs(SettingInfo, { children: [_jsx("h3", { children: "Email Notifications" }), _jsx("p", { children: "Receive updates and alerts via email" })] }), _jsx(Toggle, { "$active": settings.emailNotifications, onClick: () => handleToggle('emailNotifications') })] }), _jsxs(SettingItem, { children: [_jsxs(SettingInfo, { children: [_jsx("h3", { children: "Push Notifications" }), _jsx("p", { children: "Get real-time alerts in your browser" })] }), _jsx(Toggle, { "$active": settings.pushNotifications, onClick: () => handleToggle('pushNotifications') })] }), _jsxs(SettingItem, { children: [_jsxs(SettingInfo, { children: [_jsx("h3", { children: "SMS Notifications" }), _jsx("p", { children: "Receive critical alerts via text message" })] }), _jsx(Toggle, { "$active": settings.smsNotifications, onClick: () => handleToggle('smsNotifications') })] })] })] }));
            case 'security':
                return (_jsxs(_Fragment, { children: [_jsx(SectionTitle, { children: "Security Settings" }), _jsxs(SettingsSection, { children: [_jsxs(SettingItem, { children: [_jsxs(SettingInfo, { children: [_jsx("h3", { children: "Two-Factor Authentication" }), _jsx("p", { children: "Add an extra layer of security to your account" })] }), _jsx(Toggle, { "$active": settings.twoFactorAuth, onClick: () => handleToggle('twoFactorAuth') })] }), _jsxs(SettingItem, { children: [_jsxs(SettingInfo, { children: [_jsx("h3", { children: "Session Timeout" }), _jsx("p", { children: "Automatically log out after period of inactivity" })] }), _jsxs(Select, { value: settings.sessionTimeout, onChange: (e) => handleSelectChange('sessionTimeout', e.target.value), children: [_jsx("option", { value: "15", children: "15 minutes" }), _jsx("option", { value: "30", children: "30 minutes" }), _jsx("option", { value: "60", children: "1 hour" }), _jsx("option", { value: "120", children: "2 hours" })] })] })] })] }));
            case 'preferences':
                return (_jsxs(_Fragment, { children: [_jsx(SectionTitle, { children: "Application Preferences" }), _jsxs(SettingsSection, { children: [_jsxs(SettingItem, { children: [_jsxs(SettingInfo, { children: [_jsx("h3", { children: "Dark Mode" }), _jsx("p", { children: "Use dark theme for reduced eye strain" })] }), _jsx(Toggle, { "$active": settings.darkMode, onClick: () => handleToggle('darkMode') })] }), _jsxs(SettingItem, { children: [_jsxs(SettingInfo, { children: [_jsx("h3", { children: "Language" }), _jsx("p", { children: "Choose your preferred language" })] }), _jsxs(Select, { value: settings.language, onChange: (e) => handleSelectChange('language', e.target.value), children: [_jsx("option", { value: "en", children: "English" }), _jsx("option", { value: "es", children: "Spanish" }), _jsx("option", { value: "fr", children: "French" }), _jsx("option", { value: "de", children: "German" })] })] }), _jsxs(SettingItem, { children: [_jsxs(SettingInfo, { children: [_jsx("h3", { children: "Timezone" }), _jsx("p", { children: "Set your local timezone for accurate timestamps" })] }), _jsxs(Select, { value: settings.timezone, onChange: (e) => handleSelectChange('timezone', e.target.value), children: [_jsx("option", { value: "America/New_York", children: "Eastern Time" }), _jsx("option", { value: "America/Chicago", children: "Central Time" }), _jsx("option", { value: "America/Denver", children: "Mountain Time" }), _jsx("option", { value: "America/Los_Angeles", children: "Pacific Time" })] })] })] })] }));
            default:
                return null;
        }
    };
    return (_jsxs(SettingsContainer, { children: [_jsxs(SettingsHeader, { children: [_jsx("h1", { children: "Settings" }), _jsx("p", { children: "Manage your account settings and preferences" })] }), _jsxs(SettingsGrid, { children: [_jsxs(SettingsSidebar, { children: [_jsxs(SidebarItem, { "$active": activeTab === 'profile', onClick: () => setActiveTab('profile'), children: [_jsx(FiUser, {}), "Profile"] }), _jsxs(SidebarItem, { "$active": activeTab === 'notifications', onClick: () => setActiveTab('notifications'), children: [_jsx(FiBell, {}), "Notifications"] }), _jsxs(SidebarItem, { "$active": activeTab === 'security', onClick: () => setActiveTab('security'), children: [_jsx(FiLock, {}), "Security"] }), _jsxs(SidebarItem, { "$active": activeTab === 'preferences', onClick: () => setActiveTab('preferences'), children: [_jsx(FiGlobe, {}), "Preferences"] })] }), _jsxs(SettingsContent, { children: [renderContent(), _jsx(SaveButton, { onClick: handleSave, children: "Save Changes" })] })] })] }));
};
export default Settings;
