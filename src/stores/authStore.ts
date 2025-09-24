import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Cookies from 'js-cookie';
import { api, endpoints } from '../utils/api';
import type { AuthState, User, RegisterForm, AuthResponse } from '../types';

// Create auth store with persistence
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      // Login function
      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true });
          
          const response = await api.post<AuthResponse>(endpoints.auth.login, {
            email,
            password,
          });

          if (response.success && response.data) {
            const { user, token } = response.data;
            
            // Store token in cookies
            Cookies.set('token', token, { expires: 30 }); // 30 days
            
            // Update store state
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            throw new Error(response.message || 'Login failed');
          }
        } catch (error: any) {
          set({ isLoading: false });
          // Don't show toast error for login - let component handle it
          throw error;
        }
      },

      // Register function
      register: async (data: RegisterForm) => {
        try {
          set({ isLoading: true });
          
          const response = await api.post<AuthResponse>(endpoints.auth.register, data);

          if (response.success && response.data) {
            const { user, token } = response.data;
            
            // Store token in cookies
            Cookies.set('token', token, { expires: 30 }); // 30 days
            
            // Update store state
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            throw new Error(response.message || 'Registration failed');
          }
        } catch (error: any) {
          set({ isLoading: false });
          throw error;
        }
      },

      // Logout function
      logout: () => {
        // Remove token from cookies
        Cookies.remove('token');
        
        // Clear store state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      // Clear auth without notification (for internal use)
      clearAuth: () => {
        // Remove token from cookies
        Cookies.remove('token');
        
        // Clear store state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      // Update user function
      updateUser: (user: User) => {
        set({ user });
      },

      // Check authentication status
      checkAuth: async () => {
        try {
          const token = Cookies.get('token');
          if (!token) {
            get().clearAuth();
            return;
          }

          set({ isLoading: true });
          
          const response = await api.get<User>(endpoints.auth.me);
          
          if (response.success && response.data) {
            set({
              user: response.data,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            get().clearAuth();
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          get().clearAuth();
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
