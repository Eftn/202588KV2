import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiBell,
  FiCheck,
  FiX,
  FiInfo,
  FiAlertTriangle,
  FiAlertCircle,
  FiCheckCircle,
  FiSettings,
  FiVolume2,
  FiVolumeX,
  FiTrash2,
  FiClock
} from 'react-icons/fi';
import { useNotificationStore } from '../state/notificationStore';
import type { Notification } from '../state/notificationStore';
import { formatDistanceToNow } from 'date-fns';

// Types
interface NotificationPreferences {
  sound: boolean;
  desktop: boolean;
  groupSimilar: boolean;
  autoHide: boolean;
  autoHideDelay: number;
}

interface GroupedNotification {
  id: string;
  type: Notification['type'];
  message: string;
  count: number;
  notifications: Notification[];
  latestTimestamp: number;
}

// Styled Components
const Container = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const NotificationButton = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  background: white;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  
  &:hover {
    background: #f0f0f0;
    transform: scale(1.05);
  }
  
  &:active {
    transform: scale(0.95);
  }
`;

const NotificationBadge = styled(motion.div)`
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: #dc3545;
  color: white;
  font-size: 11px;
  font-weight: 600;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const NotificationPanel = styled(motion.div)`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  width: 380px;
  max-height: 600px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  z-index: 1000;
  display: flex;
  flex-direction: column;
`;

const PanelHeader = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8f9fa;
`;

const PanelTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const IconButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  color: #666;
  transition: all 0.2s;
  
  &:hover {
    background: #e0e0e0;
    color: #1a1a1a;
  }
`;

const NotificationList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 8px;
`;

const NotificationItem = styled(motion.div)`
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const NotificationHeader = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 8px;
`;

const NotificationIcon = styled.div<{ type: Notification['type'] }>`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  ${props => {
    switch (props.type) {
      case 'success':
        return `
          background: #d4edda;
          color: #155724;
        `;
      case 'error':
        return `
          background: #f8d7da;
          color: #721c24;
        `;
      case 'warning':
        return `
          background: #fff3cd;
          color: #856404;
        `;
      case 'info':
      default:
        return `
          background: #d1ecf1;
          color: #0c5460;
        `;
    }
  }}
`;

const NotificationContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const NotificationMessage = styled.h4`
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const NotificationTime = styled.span`
  font-size: 12px;
  font-weight: 400;
  color: #999;
`;

const NotificationDescription = styled.p`
  margin: 0;
  font-size: 13px;
  color: #666;
  line-height: 1.4;
`;

const NotificationActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
`;

const ActionButton = styled.button`
  padding: 4px 12px;
  border: 1px solid #e0e0e0;
  background: white;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #f0f0f0;
  }
  
  &.primary {
    background: #007bff;
    color: white;
    border-color: #007bff;
    
    &:hover {
      background: #0056b3;
    }
  }
`;

const GroupBadge = styled.span`
  background: #6c757d;
  color: white;
  font-size: 11px;
  font-weight: 500;
  padding: 2px 6px;
  border-radius: 10px;
  margin-left: 8px;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #999;
  
  svg {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.5;
  }
  
  p {
    margin: 0;
    font-size: 16px;
  }
`;

const SettingsPanel = styled.div`
  padding: 16px;
  border-top: 1px solid #e0e0e0;
  background: #f8f9fa;
`;

const SettingItem = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const Switch = styled.input`
  appearance: none;
  width: 40px;
  height: 20px;
  background: #ccc;
  border-radius: 10px;
  position: relative;
  cursor: pointer;
  transition: background 0.2s;
  
  &:checked {
    background: #007bff;
  }
  
  &::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    background: white;
    border-radius: 50%;
    transition: transform 0.2s;
  }
  
  &:checked::after {
    transform: translateX(20px);
  }
`;

// Component
export const NotificationCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    sound: true,
    desktop: true,
    groupSimilar: true,
    autoHide: true,
    autoHideDelay: 5000
  });
  
  const { notifications, removeNotification, clearNotifications } = useNotificationStore();
  
  // Group similar notifications
  const groupedNotifications = React.useMemo(() => {
    if (!preferences.groupSimilar) {
      return notifications.map(n => ({
        id: n.id,
        type: n.type,
        message: n.message,
        count: 1,
        notifications: [n],
        latestTimestamp: n.timestamp
      }));
    }
    
    const groups = new Map<string, GroupedNotification>();
    
    notifications.forEach(notification => {
      const key = `${notification.type}-${notification.message}`;
      const existing = groups.get(key);
      
      if (existing) {
        existing.count++;
        existing.notifications.push(notification);
        existing.latestTimestamp = Math.max(existing.latestTimestamp, notification.timestamp);
      } else {
        groups.set(key, {
          id: notification.id,
          type: notification.type,
          message: notification.message,
          count: 1,
          notifications: [notification],
          latestTimestamp: notification.timestamp
        });
      }
    });
    
    return Array.from(groups.values()).sort((a, b) => b.latestTimestamp - a.latestTimestamp);
  }, [notifications, preferences.groupSimilar]);
  
  // Request notification permission
  useEffect(() => {
    if (preferences.desktop && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [preferences.desktop]);
  
  // Show desktop notifications
  useEffect(() => {
    if (!preferences.desktop || !('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }
    
    const latestNotification = notifications[0];
    if (latestNotification && Date.now() - latestNotification.timestamp < 1000) {
      const notification = new Notification(latestNotification.message, {
        body: latestNotification.description,
        icon: '/favicon.ico',
        tag: latestNotification.id
      });
      
      notification.onclick = () => {
        window.focus();
        setIsOpen(true);
      };
      
      if (preferences.autoHide) {
        setTimeout(() => notification.close(), preferences.autoHideDelay);
      }
    }
  }, [notifications, preferences]);
  
  // Play notification sound
  useEffect(() => {
    if (!preferences.sound) return;
    
    const latestNotification = notifications[0];
    if (latestNotification && Date.now() - latestNotification.timestamp < 1000) {
      // Play sound (you would need to add an audio file)
      const audio = new Audio('/notification.mp3');
      audio.volume = 0.5;
      audio.play().catch(() => {
        // Ignore errors (e.g., autoplay blocked)
      });
    }
  }, [notifications, preferences.sound]);
  
  // Get notification icon
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success':
        return <FiCheckCircle />;
      case 'error':
        return <FiAlertCircle />;
      case 'warning':
        return <FiAlertTriangle />;
      case 'info':
      default:
        return <FiInfo />;
    }
  };
  
  // Handle notification click
  const handleNotificationClick = (notification: GroupedNotification) => {
    if (notification.notifications[0].action) {
      notification.notifications[0].action.onClick();
    }
    
    // Remove all notifications in the group
    notification.notifications.forEach(n => removeNotification(n.id));
  };
  
  // Handle remove notification
  const handleRemoveNotification = (e: React.MouseEvent, notification: GroupedNotification) => {
    e.stopPropagation();
    notification.notifications.forEach(n => removeNotification(n.id));
  };
  
  return (
    <Container>
      <NotificationButton onClick={() => setIsOpen(!isOpen)}>
        <FiBell size={20} />
        <AnimatePresence>
          {notifications.length > 0 && (
            <NotificationBadge
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              {notifications.length > 99 ? '99+' : notifications.length}
            </NotificationBadge>
          )}
        </AnimatePresence>
      </NotificationButton>
      
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 999
              }}
              onClick={() => setIsOpen(false)}
            />
            
            <NotificationPanel
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', damping: 20 }}
            >
              <PanelHeader>
                <PanelTitle>
                  <FiBell />
                  Notifications
                </PanelTitle>
                
                <HeaderActions>
                  <IconButton
                    onClick={() => setShowSettings(!showSettings)}
                    title="Settings"
                  >
                    <FiSettings />
                  </IconButton>
                  
                  <IconButton
                    onClick={() => setPreferences(prev => ({ ...prev, sound: !prev.sound }))}
                    title={preferences.sound ? 'Mute' : 'Unmute'}
                  >
                    {preferences.sound ? <FiVolume2 /> : <FiVolumeX />}
                  </IconButton>
                  
                  {notifications.length > 0 && (
                    <IconButton
                      onClick={clearNotifications}
                      title="Clear all"
                    >
                      <FiTrash2 />
                    </IconButton>
                  )}
                </HeaderActions>
              </PanelHeader>
              
              {showSettings ? (
                <SettingsPanel>
                  <SettingItem>
                    Sound notifications
                    <Switch
                      type="checkbox"
                      checked={preferences.sound}
                      onChange={(e) => setPreferences(prev => ({ ...prev, sound: e.target.checked }))}
                    />
                  </SettingItem>
                  
                  <SettingItem>
                    Desktop notifications
                    <Switch
                      type="checkbox"
                      checked={preferences.desktop}
                      onChange={(e) => setPreferences(prev => ({ ...prev, desktop: e.target.checked }))}
                    />
                  </SettingItem>
                  
                  <SettingItem>
                    Group similar
                    <Switch
                      type="checkbox"
                      checked={preferences.groupSimilar}
                      onChange={(e) => setPreferences(prev => ({ ...prev, groupSimilar: e.target.checked }))}
                    />
                  </SettingItem>
                  
                  <SettingItem>
                    Auto-hide notifications
                    <Switch
                      type="checkbox"
                      checked={preferences.autoHide}
                      onChange={(e) => setPreferences(prev => ({ ...prev, autoHide: e.target.checked }))}
                    />
                  </SettingItem>
                </SettingsPanel>
              ) : (
                <NotificationList>
                  {groupedNotifications.length === 0 ? (
                    <EmptyState>
                      <FiBell />
                      <p>No notifications</p>
                    </EmptyState>
                  ) : (
                    <AnimatePresence>
                      {groupedNotifications.map((notification) => (
                        <NotificationItem
                          key={notification.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          onClick={() => handleNotificationClick(notification)}
                        >
                          <NotificationHeader>
                            <NotificationIcon type={notification.type}>
                              {getNotificationIcon(notification.type)}
                            </NotificationIcon>
                            
                            <NotificationContent>
                              <NotificationMessage>
                                {notification.message}
                                {notification.count > 1 && (
                                  <GroupBadge>{notification.count}</GroupBadge>
                                )}
                                <NotificationTime>
                                  <FiClock size={12} style={{ marginRight: 4 }} />
                                  {formatDistanceToNow(notification.latestTimestamp, { addSuffix: true })}
                                </NotificationTime>
                              </NotificationMessage>
                              
                              {notification.notifications[0].description && (
                                <NotificationDescription>
                                  {notification.notifications[0].description}
                                </NotificationDescription>
                              )}
                              
                              {notification.notifications[0].action && (
                                <NotificationActions>
                                  <ActionButton className="primary">
                                    {notification.notifications[0].action.label}
                                  </ActionButton>
                                  <ActionButton onClick={(e) => handleRemoveNotification(e, notification)}>
                                    Dismiss
                                  </ActionButton>
                                </NotificationActions>
                              )}
                            </NotificationContent>
                            
                            <IconButton
                              onClick={(e) => handleRemoveNotification(e, notification)}
                              style={{ marginLeft: 'auto' }}
                            >
                              <FiX />
                            </IconButton>
                          </NotificationHeader>
                        </NotificationItem>
                      ))}
                    </AnimatePresence>
                  )}
                </NotificationList>
              )}
            </NotificationPanel>
          </>
        )}
      </AnimatePresence>
    </Container>
  );
};

export default NotificationCenter;