import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'MANAGER' | 'ADMIN';
  avatar?: string;
  department?: string;
  permissions?: string[];
}

interface AuthState {
  // User State
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  refreshToken: string | null;

  // Loading States
  isLoading: boolean;
  isRefreshing: boolean;

  // Error State
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAuth: () => Promise<void>;
  setUser: (user: User) => void;
  setToken: (token: string, refreshToken?: string) => void;
  clearError: () => void;

  // Permissions
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      isAuthenticated: false,
      token: null,
      refreshToken: null,
      isLoading: false,
      isRefreshing: false,
      error: null,

      // Actions
      login: async (email, password) => {
        set({ isLoading: true, error: null });

        try {
          // In a real app, this would call the auth API
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
          });

          if (!response.ok) {
            throw new Error('Invalid credentials');
          }

          const data = await response.json();

          set({
            user: data.user,
            token: data.token,
            refreshToken: data.refreshToken,
            isAuthenticated: true,
            isLoading: false
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Login failed',
            isLoading: false
          });
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          error: null
        });

        // Clear any other persisted data
        localStorage.removeItem('auth-storage');

        // Redirect to login
        window.location.href = '/signin';
      },

      refreshAuth: async () => {
        const { refreshToken } = get();
        if (!refreshToken) {
          get().logout();
          return;
        }

        set({ isRefreshing: true });

        try {
          const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken })
          });

          if (!response.ok) {
            throw new Error('Token refresh failed');
          }

          const data = await response.json();

          set({
            token: data.token,
            refreshToken: data.refreshToken,
            isRefreshing: false
          });
        } catch (error) {
          set({ isRefreshing: false });
          get().logout();
        }
      },

      setUser: (user) => set({ user, isAuthenticated: true }),

      setToken: (token, refreshToken) => set({
        token,
        refreshToken: refreshToken || get().refreshToken
      }),

      clearError: () => set({ error: null }),

      // Permission Helpers
      hasPermission: (permission) => {
        const { user } = get();
        if (!user) return false;

        // Admin has all permissions
        if (user.role === 'ADMIN') return true;

        // Check specific permissions
        return user.permissions?.includes(permission) || false;
      },

      hasRole: (role) => {
        const { user } = get();
        if (!user) return false;

        // Role hierarchy: ADMIN > MANAGER > USER
        const roleHierarchy = { USER: 0, MANAGER: 1, ADMIN: 2 };
        const userLevel = roleHierarchy[user.role] || 0;
        const requiredLevel = roleHierarchy[role as keyof typeof roleHierarchy] || 0;

        return userLevel >= requiredLevel;
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);

export default useAuthStore;
export { useAuthStore };