import { create } from 'zustand';
export const useNotificationStore = create((set) => ({
    notifications: [],
    addNotification: (notification) => {
        const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newNotification = {
            ...notification,
            id,
            timestamp: Date.now(),
            duration: notification.duration || 5000
        };
        set((state) => ({
            notifications: [...state.notifications, newNotification]
        }));
        // Auto-remove after duration
        if (newNotification.duration && newNotification.duration > 0) {
            setTimeout(() => {
                set((state) => ({
                    notifications: state.notifications.filter(n => n.id !== id)
                }));
            }, newNotification.duration);
        }
    },
    removeNotification: (id) => {
        set((state) => ({
            notifications: state.notifications.filter(n => n.id !== id)
        }));
    },
    clearNotifications: () => {
        set({ notifications: [] });
    }
}));
// Helper function for quick notifications
export const notify = {
    success: (message, description) => {
        useNotificationStore.getState().addNotification({
            type: 'success',
            message,
            description
        });
    },
    error: (message, description) => {
        useNotificationStore.getState().addNotification({
            type: 'error',
            message,
            description,
            duration: 0 // Errors don't auto-dismiss
        });
    },
    warning: (message, description) => {
        useNotificationStore.getState().addNotification({
            type: 'warning',
            message,
            description
        });
    },
    info: (message, description) => {
        useNotificationStore.getState().addNotification({
            type: 'info',
            message,
            description
        });
    }
};
