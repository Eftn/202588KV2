import React, { useState } from 'react';
import styled from 'styled-components';
import { FiUser, FiBell, FiLock, FiGlobe, FiMoon, FiSun, FiCheck, FiX } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useToastContext } from '../contexts/ToastContext';

const SettingsContainer = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const SettingsHeader = styled.div`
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

const SettingsGrid = styled.div`
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const SettingsSidebar = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 1rem;
  box-shadow: ${({ theme }) => theme.shadows.sm};
`;

const SidebarItem = styled.button<{ $active?: boolean }>`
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

const SettingsContent = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${({ theme }) => theme.shadows.sm};
`;

const SettingsSection = styled.div`
  margin-bottom: 2rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 1.5rem;
`;

const SettingItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
`;

const SettingInfo = styled.div`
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

const Toggle = styled.button<{ $active: boolean }>`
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

const Select = styled.select`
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

const SaveButton = styled.button`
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

const Settings: React.FC = () => {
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

  const handleToggle = (setting: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };

  const handleSelectChange = (setting: keyof typeof settings, value: string) => {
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
        return (
          <>
            <SectionTitle>Profile Settings</SectionTitle>
            <SettingsSection>
              <SettingItem>
                <SettingInfo>
                  <h3>Display Name</h3>
                  <p>{user?.name || 'John Doe'}</p>
                </SettingInfo>
              </SettingItem>
              <SettingItem>
                <SettingInfo>
                  <h3>Email Address</h3>
                  <p>{user?.email || 'admin@claimiq.com'}</p>
                </SettingInfo>
              </SettingItem>
              <SettingItem>
                <SettingInfo>
                  <h3>Department</h3>
                  <p>{user?.department || 'IT Administration'}</p>
                </SettingInfo>
              </SettingItem>
              <SettingItem>
                <SettingInfo>
                  <h3>Role</h3>
                  <p>{user?.role || 'Administrator'}</p>
                </SettingInfo>
              </SettingItem>
            </SettingsSection>
          </>
        );
        
      case 'notifications':
        return (
          <>
            <SectionTitle>Notification Preferences</SectionTitle>
            <SettingsSection>
              <SettingItem>
                <SettingInfo>
                  <h3>Email Notifications</h3>
                  <p>Receive updates and alerts via email</p>
                </SettingInfo>
                <Toggle 
                  $active={settings.emailNotifications}
                  onClick={() => handleToggle('emailNotifications')}
                />
              </SettingItem>
              <SettingItem>
                <SettingInfo>
                  <h3>Push Notifications</h3>
                  <p>Get real-time alerts in your browser</p>
                </SettingInfo>
                <Toggle 
                  $active={settings.pushNotifications}
                  onClick={() => handleToggle('pushNotifications')}
                />
              </SettingItem>
              <SettingItem>
                <SettingInfo>
                  <h3>SMS Notifications</h3>
                  <p>Receive critical alerts via text message</p>
                </SettingInfo>
                <Toggle 
                  $active={settings.smsNotifications}
                  onClick={() => handleToggle('smsNotifications')}
                />
              </SettingItem>
            </SettingsSection>
          </>
        );
        
      case 'security':
        return (
          <>
            <SectionTitle>Security Settings</SectionTitle>
            <SettingsSection>
              <SettingItem>
                <SettingInfo>
                  <h3>Two-Factor Authentication</h3>
                  <p>Add an extra layer of security to your account</p>
                </SettingInfo>
                <Toggle 
                  $active={settings.twoFactorAuth}
                  onClick={() => handleToggle('twoFactorAuth')}
                />
              </SettingItem>
              <SettingItem>
                <SettingInfo>
                  <h3>Session Timeout</h3>
                  <p>Automatically log out after period of inactivity</p>
                </SettingInfo>
                <Select 
                  value={settings.sessionTimeout}
                  onChange={(e) => handleSelectChange('sessionTimeout', e.target.value)}
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="120">2 hours</option>
                </Select>
              </SettingItem>
            </SettingsSection>
          </>
        );
        
      case 'preferences':
        return (
          <>
            <SectionTitle>Application Preferences</SectionTitle>
            <SettingsSection>
              <SettingItem>
                <SettingInfo>
                  <h3>Dark Mode</h3>
                  <p>Use dark theme for reduced eye strain</p>
                </SettingInfo>
                <Toggle 
                  $active={settings.darkMode}
                  onClick={() => handleToggle('darkMode')}
                />
              </SettingItem>
              <SettingItem>
                <SettingInfo>
                  <h3>Language</h3>
                  <p>Choose your preferred language</p>
                </SettingInfo>
                <Select 
                  value={settings.language}
                  onChange={(e) => handleSelectChange('language', e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                </Select>
              </SettingItem>
              <SettingItem>
                <SettingInfo>
                  <h3>Timezone</h3>
                  <p>Set your local timezone for accurate timestamps</p>
                </SettingInfo>
                <Select 
                  value={settings.timezone}
                  onChange={(e) => handleSelectChange('timezone', e.target.value)}
                >
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Denver">Mountain Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                </Select>
              </SettingItem>
            </SettingsSection>
          </>
        );
        
      default:
        return null;
    }
  };

  return (
    <SettingsContainer>
      <SettingsHeader>
        <h1>Settings</h1>
        <p>Manage your account settings and preferences</p>
      </SettingsHeader>
      
      <SettingsGrid>
        <SettingsSidebar>
          <SidebarItem 
            $active={activeTab === 'profile'}
            onClick={() => setActiveTab('profile')}
          >
            <FiUser />
            Profile
          </SidebarItem>
          <SidebarItem 
            $active={activeTab === 'notifications'}
            onClick={() => setActiveTab('notifications')}
          >
            <FiBell />
            Notifications
          </SidebarItem>
          <SidebarItem 
            $active={activeTab === 'security'}
            onClick={() => setActiveTab('security')}
          >
            <FiLock />
            Security
          </SidebarItem>
          <SidebarItem 
            $active={activeTab === 'preferences'}
            onClick={() => setActiveTab('preferences')}
          >
            <FiGlobe />
            Preferences
          </SidebarItem>
        </SettingsSidebar>
        
        <SettingsContent>
          {renderContent()}
          <SaveButton onClick={handleSave}>
            Save Changes
          </SaveButton>
        </SettingsContent>
      </SettingsGrid>
    </SettingsContainer>
  );
};

export default Settings;