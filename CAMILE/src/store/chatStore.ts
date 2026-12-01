/**
 * Chat Store – Zustand state management for the conversation UI.
 */
import { create } from 'zustand';
import type {
  ChatMessage,
  ChatPanelState,
  AIChatResponse,
  FitResult,
  WorkflowStep,
} from '@/types';
import { generateId } from '@/utils';
import { CHAT_CONFIG } from '@/config';

interface ChatState {
  // Session
  sessionId: string;
  // Panel
  panelState: ChatPanelState;
  // Messages
  messages: ChatMessage[];
  isLoading: boolean;
  isStreaming: boolean;
  streamingText: string;
  // Workflow
  activeWorkflow: WorkflowStep | null;
  // Fit
  fitResult: FitResult | null;

  // Actions
  setPanelState: (state: ChatPanelState) => void;
  togglePanel: () => void;
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  addAssistantMessage: (content: string, extra?: Partial<ChatMessage>) => void;
  addUserMessage: (content: string) => void;
  setLoading: (loading: boolean) => void;
  setStreaming: (streaming: boolean) => void;
  appendStreamingText: (chunk: string) => void;
  finalizeStreaming: (response?: AIChatResponse) => void;
  setActiveWorkflow: (step: WorkflowStep | null) => void;
  setFitResult: (result: FitResult | null) => void;
  clearConversation: () => void;
  resetSession: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessionId: generateId('session'),
  panelState: 'closed',
  messages: [],
  isLoading: false,
  isStreaming: false,
  streamingText: '',
  activeWorkflow: null,
  fitResult: null,

  setPanelState: (panelState) => set({ panelState }),

  togglePanel: () => {
    const current = get().panelState;
    set({ panelState: current === 'closed' ? 'open' : 'closed' });
  },

  addMessage: (msg) =>
    set((s) => ({
      messages: [
        ...s.messages,
        { ...msg, id: generateId('msg'), timestamp: new Date() },
      ],
    })),

  addUserMessage: (content) =>
    set((s) => ({
      messages: [
        ...s.messages,
        {
          id: generateId('msg'),
          role: 'user',
          type: 'text',
          content,
          timestamp: new Date(),
        },
      ],
    })),

  addAssistantMessage: (content, extra) =>
    set((s) => ({
      messages: [
        ...s.messages,
        {
          id: generateId('msg'),
          role: 'assistant',
          type: 'text',
          content,
          timestamp: new Date(),
          ...extra,
        },
      ],
    })),

  setLoading: (isLoading) => set({ isLoading }),
  setStreaming: (isStreaming) => set({ isStreaming, streamingText: isStreaming ? '' : get().streamingText }),

  appendStreamingText: (chunk) =>
    set((s) => ({ streamingText: s.streamingText + chunk })),

  finalizeStreaming: (response) => {
    const text = get().streamingText;
    set((s) => ({
      isStreaming: false,
      streamingText: '',
      messages: [
        ...s.messages,
        {
          id: generateId('msg'),
          role: 'assistant',
          type: 'text',
          content: response?.message ?? text,
          timestamp: new Date(),
          products: response?.products,
          metadata: response?.metadata as Record<string, unknown>,
        },
      ],
    }));
  },

  setActiveWorkflow: (activeWorkflow) => set({ activeWorkflow }),
  setFitResult: (fitResult) => set({ fitResult }),

  clearConversation: () =>
    set({
      messages: [],
      isLoading: false,
      isStreaming: false,
      streamingText: '',
      activeWorkflow: null,
      fitResult: null,
    }),

  resetSession: () =>
    set({
      sessionId: generateId('session'),
      messages: [],
      isLoading: false,
      isStreaming: false,
      streamingText: '',
      activeWorkflow: null,
      fitResult: null,
      panelState: 'closed',
    }),
}));
