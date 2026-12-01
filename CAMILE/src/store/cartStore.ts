/**
 * Cart Store – Zustand state management for the shopping cart.
 */
import { create } from 'zustand';
import type { Cart, CartItem, AddToCartInput } from '@/types';
import * as cartService from '@/services/cartService';

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;

  fetchCart: (cartId?: string) => Promise<void>;
  addItem: (input: AddToCartInput) => Promise<boolean>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearError: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  isLoading: false,
  error: null,

  fetchCart: async (cartId) => {
    set({ isLoading: true, error: null });
    const res = await cartService.getCart(cartId);
    if (res.success && res.data) {
      set({ cart: res.data, isLoading: false });
    } else {
      set({ isLoading: false, error: res.error?.message ?? 'Unable to load cart.' });
    }
  },

  addItem: async (input) => {
    set({ isLoading: true, error: null });
    const cartId = get().cart?.id;
    const res = await cartService.addToCart(cartId, input);
    if (res.success && res.data) {
      set({ cart: res.data, isLoading: false });
      return true;
    }
    set({ isLoading: false, error: res.error?.message ?? 'Unable to add to cart.' });
    return false;
  },

  removeItem: async (itemId) => {
    const cartId = get().cart?.id;
    if (!cartId) return;
    set({ isLoading: true });
    const res = await cartService.removeFromCart(cartId, itemId);
    if (res.success && res.data) {
      set({ cart: res.data, isLoading: false });
    } else {
      set({ isLoading: false, error: res.error?.message ?? 'Unable to remove item.' });
    }
  },

  updateQuantity: async (itemId, quantity) => {
    const cartId = get().cart?.id;
    if (!cartId) return;
    set({ isLoading: true });
    const res = await cartService.updateCartItem(cartId, itemId, quantity);
    if (res.success && res.data) {
      set({ cart: res.data, isLoading: false });
    } else {
      set({ isLoading: false, error: res.error?.message ?? 'Unable to update cart.' });
    }
  },

  clearError: () => set({ error: null }),
}));
