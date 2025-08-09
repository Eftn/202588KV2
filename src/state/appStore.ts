import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ViewMode = 'compact' | 'comfortable' | 'spacious';

interface NotificationSettings {
    enabled: boolean;
    sound: boolean;
    desktop: boolean;
    emailAlerts: boolean;
    alertTypes: {
        claims: boolean;
        appeals: boolean;
        agents: boolean;
        system: boolean;
    };
}

interface AppSettings {
    theme: ThemeMode;
    viewMode: ViewMode;
    sidebarCollapsed: boolean;
    notifications: NotificationSettings;
    autoSave: boolean;
    autoSaveInterval: number; // in seconds
    language: string;
    timezone: string;
    dateFormat: string;
    numberFormat: string;
}

interface AppState {
    // Settings
    settings: AppSettings;

    // UI State
    isLoading: boolean;
    isSidebarOpen: boolean;
    activeModal: string | null;
    activeDrawer: string | null;

    // Notifications
    notifications: Array<{
        id: string;
        type: 'info' | 'success' | 'warning' | 'error';
        title: string;
        message: string;
        timestamp: string;
        read: boolean;
    }>;
    unreadCount: number;

    // Actions
    updateSettings: (settings: Partial<AppSettings>) => void;
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
    openModal: (modalId: string) => void;
    closeModal: () => void;
    openDrawer: (drawerId: string) => void;
    closeDrawer: () => void;

    // Notification Actions
    addNotification: (notification: Omit<AppState['notifications'][0], 'id' | 'timestamp' | 'read'>) => void;
    markNotificationRead: (id: string) => void;
    markAllNotificationsRead: () => void;
    clearNotifications: () => void;

    // Theme Actions
    toggleTheme: () => void;
    setTheme: (theme: ThemeMode) => void;

    // Reset
    resetSettings: () => void;
}

const defaultSettings: AppSettings = {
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

const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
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
                notifications: state.notifications.map(n =>
                    n.id === id ? { ...n, read: true } : n
                ),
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
        }),
        {
            name: 'app-storage',
            partialize: (state) => ({
                settings: state.settings,
                notifications: state.notifications.slice(0, 20), // Persist only recent 20
                unreadCount: state.unreadCount
            })
        }
    )
);

export default useAppStore;