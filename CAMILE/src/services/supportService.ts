/**
 * Support Service – Customer Support Ticket API Integration
 * Ticket numbers are ALWAYS returned by the backend.
 * The frontend NEVER fabricates ticket numbers.
 */
import { API_CONFIG, FEATURES } from '@/config';
import type { SupportTicket, ApiResponse } from '@/types';
import { mockCreateTicket, mockGetTicket } from './mocks/mockSupportService';

export async function createSupportTicket(
  ticket: Omit<SupportTicket, 'id' | 'ticketNumber' | 'status' | 'createdAt' | 'updatedAt'>,
): Promise<ApiResponse<SupportTicket>> {
  if (FEATURES.devMockMode) {
    const data = await mockCreateTicket(ticket);
    return { success: true, data };
  }

  const url = `${API_CONFIG.support.baseUrl}/api/v1/support/ticket`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client': 'camille-concierge',
        Authorization: `Bearer ${typeof window !== 'undefined' ? window.sessionStorage.getItem('sr_auth_token') ?? '' : ''}`,
      },
      body: JSON.stringify(ticket),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({})) as Record<string, string>;
      return {
        success: false,
        error: { code: `HTTP_${response.status}`, message: err.message ?? 'Unable to create support ticket.' },
      };
    }
    return { success: true, data: (await response.json()) as SupportTicket };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to submit ticket. Please try again.' } };
  }
}

export async function getTicketStatus(ticketId: string): Promise<ApiResponse<SupportTicket>> {
  if (FEATURES.devMockMode) {
    const data = await mockGetTicket(ticketId);
    if (!data) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Ticket not found.' } };
    }
    return { success: true, data };
  }

  const url = `${API_CONFIG.support.baseUrl}/api/v1/support/ticket/${ticketId}`;
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'X-Client': 'camille-concierge',
        Authorization: `Bearer ${typeof window !== 'undefined' ? window.sessionStorage.getItem('sr_auth_token') ?? '' : ''}`,
      },
    });
    if (!response.ok) {
      return { success: false, error: { code: `HTTP_${response.status}`, message: 'Ticket not found.' } };
    }
    return { success: true, data: (await response.json()) as SupportTicket };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to load ticket status.' } };
  }
}

export async function escalateToHuman(
  sessionId: string,
  conversationSummary: string,
): Promise<ApiResponse<SupportTicket>> {
  return createSupportTicket({
    category: 'other',
    subject: 'Human support request',
    description: conversationSummary,
    priority: 'high',
  } as SupportTicket);
}
