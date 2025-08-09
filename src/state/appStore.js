import { create } from 'zustand';
import { persist } from 'zustand/middleware';
const defaultSettings = {
    theme: 'light',
    viewMode: 'comfortable',
    sidebarCollapsed: false,
    notifications: {
        enabled: true,
        sound: true,
        desktop: false,
        emailAlerts: false,
        alertTypes: {
            claims: true,
            appeals: true,
            agents: true,
            system: true,
        },
    },
    autoSave: true,
    autoSaveInterval: 30,
    language: 'en',
    timezone: 'America/Chicago',
    dateFormat: 'MM/DD/YYYY',
    numberFormat: 'en-US',
};
const useAppStore = create()(persist((set, get) => ({
    // Initial State
    settings: defaultSettings,
    isLoading: false,
    isSidebarOpen: true,
    activeModal: null,
    activeDrawer: null,
    notifications: [],
    unreadCount: 0,
    // Settings Actions
    updateSettings: (newSettings) => set(state => ({
        settings: { ...state.settings, ...newSettings }
    })),
    toggleSidebar: () => set(state => ({
        isSidebarOpen: !state.isSidebarOpen,
        settings: {
            ...state.settings,
            sidebarCollapsed: !state.isSidebarOpen
        }
    })),
    setSidebarOpen: (open) => set({ isSidebarOpen: open }),
    openModal: (modalId) => set({ activeModal: modalId }),
    closeModal: () => set({ activeModal: null }),
    openDrawer: (drawerId) => set({ activeDrawer: drawerId }),
    closeDrawer: () => set({ activeDrawer: null }),
    // Notification Actions
    addNotification: (notification) => {
        const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const newNotification = {
            ...notification,
            id,
            timestamp: new Date().toISOString(),
            read: false
        };
        set(state => ({
            notifications: [newNotification, ...state.notifications].slice(0, 50), // Keep last 50
            unreadCount: state.unreadCount + 1
        }));
        // Show browser notification if enabled
        const { settings } = get();
        if (settings.notifications.enabled && settings.notifications.desktop) {
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(notification.title, {
                    body: notification.message,
                    icon: '/favicon.ico'
                });
            }
        }
        // Play sound if enabled
        if (settings.notifications.enabled && settings.notifications.sound) {
            // Play notification sound
            const audio = new Audio('/notification.mp3');
            audio.play().catch(() => { });
        }
    },
    markNotificationRead: (id) => set(state => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n),
        unreadCount: Math.max(0, state.unreadCount - 1)
    })),
    markAllNotificationsRead: () => set(state => ({
        notifications: state.notifications.map(n => ({ ...n, read: true })),
        unreadCount: 0
    })),
    clearNotifications: () => set({
        notifications: [],
        unreadCount: 0
    }),
    // Theme Actions
    toggleTheme: () => set(state => ({
        settings: {
            ...state.settings,
            theme: state.settings.theme === 'light' ? 'dark' : 'light'
        }
    })),
    setTheme: (theme) => set(state => ({
        settings: { ...state.settings, theme }
    })),
    // Reset
    resetSettings: () => set({ settings: defaultSettings })
}), {
    name: 'app-storage',
    partialize: (state) => ({
        settings: state.settings,
        notifications: state.notifications.slice(0, 20), // Persist only recent 20
        unreadCount: state.unreadCount
    })
}));
export default useAppStore;
