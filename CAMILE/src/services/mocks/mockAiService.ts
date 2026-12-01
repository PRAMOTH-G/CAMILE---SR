/**
 * DEVELOPMENT MOCK SERVICES
 * ============================================================
 * These are ONLY used when NEXT_PUBLIC_DEV_MOCK_MODE=true.
 * They NEVER appear in production builds.
 * All mock data is clearly labelled as simulated.
 * ============================================================
 */
import type { AIChatRequest, AIChatResponse, AIIntent } from '@/types';
import { generateId } from '@/utils';

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

function detectMockIntent(message: string): AIIntent {
  const lower = message.toLowerCase();
  if (lower.includes('size') || lower.includes('fit') || lower.includes('measurement')) return 'fit_quiz';
  if (lower.includes('track') || lower.includes('order') || lower.includes('delivery')) return 'order_track';
  if (lower.includes('return') || lower.includes('exchange')) return 'returns_start';
  if (lower.includes('refund')) return 'refund_status';
  if (lower.includes('damaged') || lower.includes('broken') || lower.includes('defective')) return 'damaged_product';
  if (lower.includes('human') || lower.includes('agent') || lower.includes('support')) return 'support_human';
  if (lower.includes('bra') || lower.includes('lingerie') || lower.includes('comfort')) return 'product_recommendation';
  return 'general_query';
}

const MOCK_RESPONSES: Partial<Record<AIIntent, string>> = {
  fit_quiz: "I'd love to help you find your perfect fit! Let me guide you through our fitting process. This takes just a few minutes and will help you find the most comfortable size.",
  order_track: "I can help you track your order. Could you please provide your order number? If you're logged in, I can also look up your recent orders.",
  returns_start: "I can help you with a return or exchange. Please note that returns are subject to our policy. Let me walk you through the process.",
  refund_status: "Let me help you check the status of your refund. I'll need to verify your order details first.",
  damaged_product: "I'm sorry to hear you received a damaged product. I'll help you raise a complaint right away. Could you tell me which item was affected?",
  support_human: "Of course! I'll connect you with our support team. Would you like me to create a support ticket so an agent can follow up with you?",
  product_recommendation: "I'd be happy to help you find the perfect style. Based on your needs, here are some options from our collection:",
  general_query: "Thank you for reaching out to Saint Roman. I'm Camille, and I'm here to assist you. How can I help you today?",
};

export async function mockAIResponse(request: AIChatRequest): Promise<AIChatResponse> {
  await delay(800 + Math.random() * 600);

  const intent = detectMockIntent(request.message);
  const message = MOCK_RESPONSES[intent] ?? MOCK_RESPONSES.general_query ?? 'How can I help?';

  return {
    session_id: request.session_id,
    message: `[DEV MODE] ${message}`,
    intent,
    actions: intent === 'fit_quiz' ? [{ type: 'open_fit_quiz' }] : [],
    metadata: { mock: true, intent },
  };
}
