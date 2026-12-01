/**
 * AI Service – Person 1 Integration Layer
 *
 * Connects the Camille frontend to Person 1's Generative AI service.
 * Uses an adapter pattern so the actual API contract can be swapped
 * without rewriting the UI.
 *
 * MOCK MODE: When NEXT_PUBLIC_DEV_MOCK_MODE=true, returns predictable mock
 * responses for development. This is clearly separate from production.
 */
import { API_CONFIG, FEATURES } from '@/config';
import { generateId } from '@/utils';
import type {
  AIChatRequest,
  AIChatResponse,
  AIIntent,
  ApiResponse,
  Product,
} from '@/types';
import { mockAIResponse } from './mocks/mockAiService';

// ─── Response Adapter ─────────────────────────────────────────────────────────
// Normalises whatever Person 1 returns into our internal AIChatResponse type.
function adaptAIResponse(raw: Record<string, unknown>): AIChatResponse {
  return {
    session_id: (raw.session_id as string) ?? (raw.sessionId as string) ?? generateId('session'),
    message:
      (raw.message as string) ??
      (raw.response as string) ??
      (raw.text as string) ??
      'I received your message. How can I help you?',
    intent: (raw.intent as AIIntent) ?? undefined,
    actions: Array.isArray(raw.actions) ? (raw.actions as AIChatResponse['actions']) : [],
    products: Array.isArray(raw.products) ? (raw.products as Product[]) : undefined,
    metadata: (raw.metadata as Record<string, unknown>) ?? {},
  };
}

// ─── SSE Streaming Support ────────────────────────────────────────────────────
export async function streamAIChat(
  request: AIChatRequest,
  onChunk: (chunk: string) => void,
  onComplete: (response: AIChatResponse) => void,
  onError: (error: string) => void,
): Promise<void> {
  if (FEATURES.devMockMode) {
    // Simulate streaming in mock mode
    const mock = await mockAIResponse(request);
    const words = mock.message.split(' ');
    for (const word of words) {
      await new Promise(r => setTimeout(r, 60));
      onChunk(word + ' ');
    }
    onComplete(mock);
    return;
  }

  const url = `${API_CONFIG.ai.baseUrl}/api/${API_CONFIG.ai.version}/chat/stream`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.ai.timeout);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        'X-Client': 'camille-concierge',
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok || !response.body) {
      onError('AI service is temporarily unavailable.');
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';
    let finalResponse: AIChatResponse | null = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim();
          if (data === '[DONE]') continue;
          try {
            const parsed = JSON.parse(data) as Record<string, unknown>;
            if (parsed.type === 'text_delta') {
              const delta = (parsed.delta as string) ?? '';
              fullText += delta;
              onChunk(delta);
            } else if (parsed.type === 'final') {
              finalResponse = adaptAIResponse(parsed as Record<string, unknown>);
            }
          } catch {
            // Skip malformed SSE lines
          }
        }
      }
    }

    onComplete(
      finalResponse ?? {
        session_id: request.session_id,
        message: fullText.trim(),
        intent: undefined,
        actions: [],
        metadata: {},
      },
    );
  } catch (err) {
    clearTimeout(timeoutId);
    if ((err as Error).name === 'AbortError') {
      onError('Request timed out. Please try again.');
    } else {
      onError('Unable to reach the AI service. Please try again.');
    }
  }
}

// ─── Standard (non-streaming) Chat ────────────────────────────────────────────
export async function sendChatMessage(
  request: AIChatRequest,
): Promise<ApiResponse<AIChatResponse>> {
  if (FEATURES.devMockMode) {
    const mock = await mockAIResponse(request);
    return { success: true, data: mock };
  }

  const url = `${API_CONFIG.ai.baseUrl}/api/${API_CONFIG.ai.version}/chat`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.ai.timeout);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Client': 'camille-concierge',
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return {
        success: false,
        error: {
          code: (err as Record<string, string>).code ?? `HTTP_${response.status}`,
          message:
            (err as Record<string, string>).message ??
            'The AI service is temporarily unavailable.',
          statusCode: response.status,
        },
      };
    }

    const raw = (await response.json()) as Record<string, unknown>;
    return { success: true, data: adaptAIResponse(raw) };
  } catch (err) {
    clearTimeout(timeoutId);
    return {
      success: false,
      error: {
        code: (err as Error).name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
        message:
          (err as Error).name === 'AbortError'
            ? 'Request timed out. Please try again.'
            : 'Unable to reach the AI service. Please check your connection.',
      },
    };
  }
}

// ─── Session Reset ────────────────────────────────────────────────────────────
export async function resetAISession(sessionId: string): Promise<boolean> {
  if (FEATURES.devMockMode) return true;

  const url = `${API_CONFIG.ai.baseUrl}/api/${API_CONFIG.ai.version}/sessions/${sessionId}`;
  try {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: { 'X-Client': 'camille-concierge' },
    });
    return response.ok;
  } catch {
    return false;
  }
}
