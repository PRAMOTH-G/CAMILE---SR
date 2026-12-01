/**
 * Base API client with error handling, timeouts, auth headers and retry logic.
 * All service files extend this client.
 */
import { API_CONFIG } from '@/config';
import type { ApiError, ApiResponse } from '@/types';

export class ApiClient {
  protected baseUrl: string;
  protected timeout: number;
  private abortControllers = new Map<string, AbortController>();

  constructor(baseUrl: string, timeout = 10_000) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
  }

  protected getHeaders(additionalHeaders?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Client': 'camille-concierge',
      ...additionalHeaders,
    };

    // Auth token from session (not localStorage for security)
    if (typeof window !== 'undefined') {
      const token = window.sessionStorage.getItem('sr_auth_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  protected async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    options?: {
      requestId?: string;
      additionalHeaders?: Record<string, string>;
      retries?: number;
    },
  ): Promise<ApiResponse<T>> {
    const { requestId, additionalHeaders, retries = 1 } = options ?? {};

    // Cancel previous request with same ID
    if (requestId) {
      this.abortControllers.get(requestId)?.abort();
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    if (requestId) {
      this.abortControllers.set(requestId, controller);
    }

    const url = `${this.baseUrl}${path}`;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch(url, {
          method,
          headers: this.getHeaders(additionalHeaders),
          body: body != null ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorBody = await response.json().catch(() => ({}));
          const apiError: ApiError = {
            code: errorBody.code ?? `HTTP_${response.status}`,
            message: errorBody.message ?? this.httpErrorMessage(response.status),
            statusCode: response.status,
            details: errorBody.details,
          };
          return { success: false, error: apiError };
        }

        // Handle empty responses (204 No Content)
        if (response.status === 204) {
          return { success: true };
        }

        const data = (await response.json()) as T;
        return { success: true, data };
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          return {
            success: false,
            error: { code: 'REQUEST_ABORTED', message: 'Request was cancelled.' },
          };
        }
        if (attempt < retries) {
          // Exponential backoff
          await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 500));
          continue;
        }
        return {
          success: false,
          error: {
            code: 'NETWORK_ERROR',
            message: 'Unable to connect. Please check your connection.',
          },
        };
      } finally {
        if (requestId) this.abortControllers.delete(requestId);
      }
    }

    return { success: false, error: { code: 'UNKNOWN', message: 'An unexpected error occurred.' } };
  }

  protected get<T>(path: string, options?: Parameters<typeof this.request>[3]) {
    return this.request<T>('GET', path, undefined, options);
  }

  protected post<T>(path: string, body?: unknown, options?: Parameters<typeof this.request>[3]) {
    return this.request<T>('POST', path, body, options);
  }

  protected put<T>(path: string, body?: unknown, options?: Parameters<typeof this.request>[3]) {
    return this.request<T>('PUT', path, body, options);
  }

  protected patch<T>(path: string, body?: unknown, options?: Parameters<typeof this.request>[3]) {
    return this.request<T>('PATCH', path, body, options);
  }

  protected delete<T>(path: string, options?: Parameters<typeof this.request>[3]) {
    return this.request<T>('DELETE', path, undefined, options);
  }

  private httpErrorMessage(status: number): string {
    switch (status) {
      case 400: return 'Invalid request. Please check your input.';
      case 401: return 'Please sign in to continue.';
      case 403: return 'You do not have permission for this action.';
      case 404: return 'The requested information was not found.';
      case 409: return 'A conflict occurred. Please try again.';
      case 422: return 'The provided information is invalid.';
      case 429: return 'Too many requests. Please wait a moment and try again.';
      case 500: return 'A server error occurred. Please try again later.';
      case 502:
      case 503:
        return 'The service is temporarily unavailable. Please try again shortly.';
      default: return 'An error occurred. Please try again.';
    }
  }

  /** Cancel any in-flight request by ID */
  cancel(requestId: string) {
    this.abortControllers.get(requestId)?.abort();
    this.abortControllers.delete(requestId);
  }
}

// ─── Shared client instances ──────────────────────────────────────────────────
export const apiClients = {
  ai: new ApiClient(API_CONFIG.ai.baseUrl, API_CONFIG.ai.timeout),
  fit: new ApiClient(API_CONFIG.fit.baseUrl, API_CONFIG.fit.timeout),
  commerce: new ApiClient(API_CONFIG.commerce.baseUrl, API_CONFIG.commerce.timeout),
  orders: new ApiClient(API_CONFIG.orders.baseUrl, API_CONFIG.orders.timeout),
  returns: new ApiClient(API_CONFIG.returns.baseUrl, API_CONFIG.returns.timeout),
  support: new ApiClient(API_CONFIG.support.baseUrl, API_CONFIG.support.timeout),
};
