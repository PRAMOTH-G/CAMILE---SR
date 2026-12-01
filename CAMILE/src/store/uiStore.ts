/**
 * UI Store – Global UI state.
 */
import { create } from 'zustand';

interface UIState {
  isMobile: boolean;
  currentPage: string;
  currentProductId: string | null;
  isCartOpen: boolean;
  toasts: { id: string; message: string; type: 'success' | 'error' | 'info' }[];

  setIsMobile: (v: boolean) => void;
  setCurrentPage: (page: string) => void;
  setCurrentProductId: (id: string | null) => void;
  setCartOpen: (open: boolean) => void;
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMobile: false,
  currentPage: '/',
  currentProductId: null,
  isCartOpen: false,
  toasts: [],

  setIsMobile: (isMobile) => set({ isMobile }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setCurrentProductId: (currentProductId) => set({ currentProductId }),
  setCartOpen: (isCartOpen) => set({ isCartOpen }),
  addToast: (message, type = 'info') => {
    const id = Math.random().toString(36).slice(2, 8);
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 5000);
  },
  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
