/**
 * Return Service – Returns & Exchanges API Integration
 * Policy eligibility is determined by the BACKEND only.
 * The frontend NEVER independently calculates return eligibility.
 */
import { API_CONFIG, FEATURES } from '@/config';
import type { ReturnRequest, ApiResponse } from '@/types';
import { mockSubmitReturn, mockGetReturn } from './mocks/mockReturnService';

export async function checkReturnEligibility(
  orderId: string,
  orderItemId: string,
): Promise<ApiResponse<{ isEligible: boolean; reason?: string; policyNote?: string }>> {
  if (FEATURES.devMockMode) {
    return {
      success: true,
      data: {
        isEligible: true,
        policyNote: '[DEV MODE] Eligibility is simulated. Actual eligibility is determined by the backend.',
      },
    };
  }

  const url = `${API_CONFIG.returns.baseUrl}/api/v1/returns/eligibility?order_id=${orderId}&item_id=${orderItemId}`;
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'X-Client': 'camille-concierge',
        Authorization: `Bearer ${typeof window !== 'undefined' ? window.sessionStorage.getItem('sr_auth_token') ?? '' : ''}`,
      },
    });
    if (!response.ok) {
      return {
        success: false,
        error: { code: `HTTP_${response.status}`, message: 'Unable to check return eligibility.' },
      };
    }
    return { success: true, data: (await response.json()) as { isEligible: boolean; reason?: string; policyNote?: string } };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to check eligibility.' } };
  }
}

export async function submitReturn(
  request: Omit<ReturnRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
): Promise<ApiResponse<ReturnRequest>> {
  if (FEATURES.devMockMode) {
    const data = await mockSubmitReturn(request);
    return { success: true, data };
  }

  const url = `${API_CONFIG.returns.baseUrl}/api/v1/returns/request`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client': 'camille-concierge',
        Authorization: `Bearer ${typeof window !== 'undefined' ? window.sessionStorage.getItem('sr_auth_token') ?? '' : ''}`,
      },
      body: JSON.stringify(request),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({})) as Record<string, string>;
      return {
        success: false,
        error: { code: `HTTP_${response.status}`, message: err.message ?? 'Unable to submit return request.' },
      };
    }
    return { success: true, data: (await response.json()) as ReturnRequest };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to submit return request.' } };
  }
}

export async function getReturnStatus(returnId: string): Promise<ApiResponse<ReturnRequest>> {
  if (FEATURES.devMockMode) {
    const data = await mockGetReturn(returnId);
    if (!data) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Return request not found.' } };
    }
    return { success: true, data };
  }

  const url = `${API_CONFIG.returns.baseUrl}/api/v1/returns/${returnId}`;
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'X-Client': 'camille-concierge',
        Authorization: `Bearer ${typeof window !== 'undefined' ? window.sessionStorage.getItem('sr_auth_token') ?? '' : ''}`,
      },
    });
    if (!response.ok) {
      return { success: false, error: { code: `HTTP_${response.status}`, message: 'Unable to retrieve return status.' } };
    }
    return { success: true, data: (await response.json()) as ReturnRequest };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to load return status.' } };
  }
}

export async function uploadReturnAttachment(
  file: File,
  returnId?: string,
): Promise<ApiResponse<{ url: string }>> {
  if (FEATURES.devMockMode) {
    return {
      success: true,
      data: { url: `https://example.com/dev-uploads/${file.name}` },
    };
  }

  const formData = new FormData();
  formData.append('file', file);
  if (returnId) formData.append('return_id', returnId);

  const url = `${API_CONFIG.support.baseUrl}/api/v1/uploads`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'X-Client': 'camille-concierge',
        Authorization: `Bearer ${typeof window !== 'undefined' ? window.sessionStorage.getItem('sr_auth_token') ?? '' : ''}`,
      },
      body: formData,
    });
    if (!response.ok) {
      return { success: false, error: { code: `HTTP_${response.status}`, message: 'File upload failed.' } };
    }
    return { success: true, data: (await response.json()) as { url: string } };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'File upload failed.' } };
  }
}
