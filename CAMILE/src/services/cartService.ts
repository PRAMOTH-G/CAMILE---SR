/**
 * Cart Service – Commerce Cart API Integration
 */
import { API_CONFIG, FEATURES } from '@/config';
import type { Cart, AddToCartInput, ApiResponse } from '@/types';
import { mockCart, mockAddToCart, mockRemoveFromCart } from './mocks/mockCartService';

export async function getCart(cartId?: string): Promise<ApiResponse<Cart>> {
  if (FEATURES.devMockMode) return { success: true, data: await mockCart(cartId) };

  const url = `${API_CONFIG.commerce.baseUrl}/api/${API_CONFIG.commerce.version}/cart${cartId ? `/${cartId}` : ''}`;
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'X-Client': 'camille-concierge' },
    });
    if (!response.ok) {
      return { success: false, error: { code: `HTTP_${response.status}`, message: 'Unable to load cart.' } };
    }
    return { success: true, data: (await response.json()) as Cart };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to load cart.' } };
  }
}

export async function addToCart(
  cartId: string | undefined,
  input: AddToCartInput,
): Promise<ApiResponse<Cart>> {
  if (FEATURES.devMockMode) return { success: true, data: await mockAddToCart(input) };

  const url = `${API_CONFIG.commerce.baseUrl}/api/${API_CONFIG.commerce.version}/cart/${cartId ?? 'new'}/items`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Client': 'camille-concierge' },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({})) as Record<string, string>;
      return {
        success: false,
        error: { code: `HTTP_${response.status}`, message: err.message ?? 'Unable to add to cart.' },
      };
    }
    return { success: true, data: (await response.json()) as Cart };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to add to cart.' } };
  }
}

export async function removeFromCart(
  cartId: string,
  itemId: string,
): Promise<ApiResponse<Cart>> {
  if (FEATURES.devMockMode) return { success: true, data: await mockRemoveFromCart(cartId, itemId) };

  const url = `${API_CONFIG.commerce.baseUrl}/api/${API_CONFIG.commerce.version}/cart/${cartId}/items/${itemId}`;
  try {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: { 'X-Client': 'camille-concierge' },
    });
    if (!response.ok) {
      return { success: false, error: { code: `HTTP_${response.status}`, message: 'Unable to remove item.' } };
    }
    return { success: true, data: (await response.json()) as Cart };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to remove item.' } };
  }
}

export async function updateCartItem(
  cartId: string,
  itemId: string,
  quantity: number,
): Promise<ApiResponse<Cart>> {
  if (FEATURES.devMockMode) return { success: true, data: await mockCart(cartId) };

  const url = `${API_CONFIG.commerce.baseUrl}/api/${API_CONFIG.commerce.version}/cart/${cartId}/items/${itemId}`;
  try {
    const response = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Client': 'camille-concierge' },
      body: JSON.stringify({ quantity }),
    });
    if (!response.ok) {
      return { success: false, error: { code: `HTTP_${response.status}`, message: 'Unable to update cart.' } };
    }
    return { success: true, data: (await response.json()) as Cart };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to update cart.' } };
  }
}

export function getCheckoutUrl(cartId: string): string {
  if (FEATURES.devMockMode) {
    return '#checkout-dev-mode';
  }
  return `${API_CONFIG.commerce.baseUrl}/checkout/${cartId}`;
}
