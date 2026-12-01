/**
 * useChat – React hook for the Camille chat interaction lifecycle.
 */
'use client';
import { useCallback, useRef, useEffect } from 'react';
import { useChatStore } from '@/store/chatStore';
import { useUIStore } from '@/store/uiStore';
import { sendChatMessage, streamAIChat, resetAISession } from '@/services/aiService';
import { CHAT_CONFIG, FEATURES } from '@/config';
import type { AIChatRequest } from '@/types';

export function useChat() {
  const store = useChatStore();
  const { currentPage, currentProductId } = useUIStore();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [store.messages, store.streamingText, scrollToBottom]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || store.isLoading || store.isStreaming) return;

      store.addUserMessage(content.trim());
      store.setLoading(true);

      const request: AIChatRequest = {
        session_id: store.sessionId,
        message: content.trim(),
        customer_id: null,
        context: {
          page: currentPage,
          product_id: currentProductId,
          cart_items: [],
        },
      };

      try {
        store.setLoading(false);
        store.setStreaming(true);

        await streamAIChat(
          request,
          (chunk) => store.appendStreamingText(chunk),
          (response) => {
            store.finalizeStreaming(response);
            // Handle actions
            if (response.intent === 'fit_quiz' || response.actions?.some(a => a.type === 'open_fit_quiz')) {
              store.setActiveWorkflow('fit_intro');
            }
          },
          (error) => {
            store.setStreaming(false);
            store.addAssistantMessage(error, { type: 'error' });
          },
        );
      } catch {
        store.setLoading(false);
        store.setStreaming(false);
        store.addAssistantMessage(
          'Something went wrong. Please try again.',
          { type: 'error' },
        );
      }
    },
    [store, currentPage, currentProductId],
  );

  const handleQuickAction = useCallback(
    (intent: string) => {
      const action = CHAT_CONFIG.quickActions.find((a) => a.intent === intent);
      if (!action) return;

      switch (intent) {
        case 'fit_quiz':
          store.setActiveWorkflow('fit_intro');
          store.addAssistantMessage(
            "Let me help you find your perfect size. I'll guide you through a quick fitting questionnaire. Your measurements are kept private and are not stored after your session ends.",
          );
          break;
        case 'order_track':
          store.setActiveWorkflow('order_lookup');
          store.addAssistantMessage(
            'I can help you track your order. Please enter your order number.',
          );
          break;
        case 'returns_start':
          store.setActiveWorkflow('return_order_select');
          store.addAssistantMessage(
            "I'll help you with a return or exchange. Let me look up your order first.",
          );
          break;
        case 'support_human':
          store.setActiveWorkflow('support_category');
          store.addAssistantMessage(
            "Of course! I'll help you get in touch with our support team. What is this regarding?",
          );
          break;
        default:
          sendMessage(action.label);
      }
    },
    [store, sendMessage],
  );

  const resetConversation = useCallback(async () => {
    await resetAISession(store.sessionId);
    store.clearConversation();
  }, [store]);

  const resetFullSession = useCallback(async () => {
    await resetAISession(store.sessionId);
    store.resetSession();
  }, [store]);

  return {
    messages: store.messages,
    isLoading: store.isLoading,
    isStreaming: store.isStreaming,
    streamingText: store.streamingText,
    panelState: store.panelState,
    activeWorkflow: store.activeWorkflow,
    fitResult: store.fitResult,
    sessionId: store.sessionId,
    messagesEndRef,

    sendMessage,
    handleQuickAction,
    resetConversation,
    resetFullSession,
    setPanelState: store.setPanelState,
    togglePanel: store.togglePanel,
    setActiveWorkflow: store.setActiveWorkflow,
  };
}
