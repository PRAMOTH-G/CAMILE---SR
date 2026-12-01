/**
 * Order Service – Order Management API Integration
 * Order tracking requires authentication or backend verification.
 * The frontend NEVER fabricates order data.
 */
import { API_CONFIG, FEATURES } from '@/config';
import type { Order, ApiResponse } from '@/types';
import { mockGetOrder, mockGetOrders } from './mocks/mockOrderService';

export async function getOrder(orderId: string): Promise<ApiResponse<Order>> {
  if (FEATURES.devMockMode) {
    const order = await mockGetOrder(orderId);
    if (!order) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Order not found. Please check the order ID.' } };
    }
    return { success: true, data: order };
  }

  const url = `${API_CONFIG.orders.baseUrl}/api/v1/orders/${orderId}`;
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'X-Client': 'camille-concierge',
        Authorization: `Bearer ${typeof window !== 'undefined' ? window.sessionStorage.getItem('sr_auth_token') ?? '' : ''}`,
      },
    });
    if (response.status === 401 || response.status === 403) {
      return {
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Please sign in to view this order.', statusCode: response.status },
      };
    }
    if (response.status === 404) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Order not found.' } };
    }
    if (!response.ok) {
      return { success: false, error: { code: `HTTP_${response.status}`, message: 'Unable to retrieve order.' } };
    }
    return { success: true, data: (await response.json()) as Order };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to retrieve order. Please try again.' } };
  }
}

export async function getOrders(): Promise<ApiResponse<Order[]>> {
  if (FEATURES.devMockMode) {
    const orders = await mockGetOrders();
    return { success: true, data: orders };
  }

  const url = `${API_CONFIG.orders.baseUrl}/api/v1/orders`;
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'X-Client': 'camille-concierge',
        Authorization: `Bearer ${typeof window !== 'undefined' ? window.sessionStorage.getItem('sr_auth_token') ?? '' : ''}`,
      },
    });
    if (response.status === 401 || response.status === 403) {
      return {
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Please sign in to view your orders.', statusCode: response.status },
      };
    }
    if (!response.ok) {
      return { success: false, error: { code: `HTTP_${response.status}`, message: 'Unable to load orders.' } };
    }
    return { success: true, data: (await response.json()) as Order[] };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to load orders.' } };
  }
}

export async function cancelOrder(orderId: string): Promise<ApiResponse<Order>> {
  if (FEATURES.devMockMode) {
    return {
      success: false,
      error: {
        code: 'DEV_MODE',
        message: '[DEV MODE] Order cancellation is not available in development mode.',
      },
    };
  }

  const url = `${API_CONFIG.orders.baseUrl}/api/v1/orders/${orderId}/cancel`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client': 'camille-concierge',
        Authorization: `Bearer ${typeof window !== 'undefined' ? window.sessionStorage.getItem('sr_auth_token') ?? '' : ''}`,
      },
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({})) as Record<string, string>;
      return {
        success: false,
        error: { code: `HTTP_${response.status}`, message: err.message ?? 'Unable to cancel order.' },
      };
    }
    return { success: true, data: (await response.json()) as Order };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to cancel order.' } };
  }
}
