import { create } from 'zustand';
import type { AppState } from '../types';

// Create app store for global application state
export const useAppStore = create<AppState>((set) => ({
  isLoading: false,
  error: null,

  // Set loading state
  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  // Set error state
  setError: (error: string | null) => {
    set({ error });
  },

  // Clear error state
  clearError: () => {
    set({ error: null });
  },
}));
