/**
 * Unit Tests – Chat Store
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { useChatStore } from '@/store/chatStore';

describe('chatStore', () => {
  beforeEach(() => {
    useChatStore.getState().resetSession();
  });

  it('starts with empty messages', () => {
    expect(useChatStore.getState().messages).toHaveLength(0);
  });

  it('adds user messages', () => {
    useChatStore.getState().addUserMessage('Hello');
    expect(useChatStore.getState().messages).toHaveLength(1);
    expect(useChatStore.getState().messages[0].role).toBe('user');
    expect(useChatStore.getState().messages[0].content).toBe('Hello');
  });

  it('adds assistant messages', () => {
    useChatStore.getState().addAssistantMessage('Hi there!');
    expect(useChatStore.getState().messages[0].role).toBe('assistant');
  });

  it('clears conversation', () => {
    useChatStore.getState().addUserMessage('test');
    useChatStore.getState().clearConversation();
    expect(useChatStore.getState().messages).toHaveLength(0);
  });

  it('resets session with new ID', () => {
    const { sessionId } = useChatStore.getState();
    useChatStore.getState().addUserMessage('test');
    useChatStore.getState().resetSession();
    expect(useChatStore.getState().messages).toHaveLength(0);
    expect(useChatStore.getState().sessionId).not.toBe(sessionId);
  });

  it('manages panel state', () => {
    useChatStore.getState().setPanelState('open');
    expect(useChatStore.getState().panelState).toBe('open');
    useChatStore.getState().togglePanel();
    expect(useChatStore.getState().panelState).toBe('closed');
  });

  it('sets loading state', () => {
    useChatStore.getState().setLoading(true);
    expect(useChatStore.getState().isLoading).toBe(true);
    useChatStore.getState().setLoading(false);
    expect(useChatStore.getState().isLoading).toBe(false);
  });

  it('manages streaming text', () => {
    useChatStore.getState().setStreaming(true);
    useChatStore.getState().appendStreamingText('Hello');
    useChatStore.getState().appendStreamingText(' World');
    expect(useChatStore.getState().streamingText).toBe('Hello World');
  });
});
