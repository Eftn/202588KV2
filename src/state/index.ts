// Import stores
import useUseCaseStore from './useCaseStore';
import useDemoStore from './demoStore';
import useAuthStore from './authStore';
import useAppStore from './appStore';

// Export all stores from a central location
export { useUseCaseStore, useDemoStore, useAuthStore, useAppStore };

// Export types
export * from './types';
export type { PersonaType } from './demoStore';
export type { User } from './authStore';
export type { ThemeMode, ViewMode } from './appStore';

// Store selectors for common use cases
export const useActiveUseCase = () => {
    const activeUseCaseId = useUseCaseStore(state => state.activeUseCaseId);
    const getUseCase = useUseCaseStore(state => state.getUseCase);
    return activeUseCaseId ? getUseCase(activeUseCaseId) : null;
};

export const useCurrentUser = () => {
    return useAuthStore(state => state.user);
};

export const useIsAuthenticated = () => {
    return useAuthStore(state => state.isAuthenticated);
};

export const useTheme = () => {
    return useAppStore(state => state.settings.theme);
};

export const useNotifications = () => {
    const notifications = useAppStore(state => state.notifications);
    const unreadCount = useAppStore(state => state.unreadCount);
    const addNotification = useAppStore(state => state.addNotification);
    const markNotificationRead = useAppStore(state => state.markNotificationRead);
    const markAllNotificationsRead = useAppStore(state => state.markAllNotificationsRead);

    return {
        notifications,
        unreadCount,
        addNotification,
        markNotificationRead,
        markAllNotificationsRead
    };
};

export const useDemoMode = () => {
    const isDemoMode = useDemoStore(state => state.isDemoMode);
    const currentPersona = useDemoStore(state => state.currentPersona);
    const toggleDemoMode = useDemoStore(state => state.toggleDemoMode);
    const setPersona = useDemoStore(state => state.setPersona);

    return {
        isDemoMode,
        currentPersona,
        toggleDemoMode,
        setPersona
    };
};

// Helper to reset all stores (useful for logout or demo reset)
export const resetAllStores = () => {
    useUseCaseStore.getState().useCases.forEach(useCase => {
        useUseCaseStore.getState().resetUseCase(useCase.id);
    });

    useDemoStore.getState().resetDemo();
    useAuthStore.getState().logout();
    useAppStore.getState().resetSettings();
};