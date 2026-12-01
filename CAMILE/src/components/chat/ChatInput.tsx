'use client';
import React, { useState, useRef, useCallback } from 'react';
import { cn } from '@/utils';
import { CHAT_CONFIG, FEATURES } from '@/config';
import { VoiceControls } from '@/components/voice/VoiceControls';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export function ChatInput({ onSend, isLoading, disabled }: ChatInputProps) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || isLoading || disabled) return;
    if (trimmed.length > CHAT_CONFIG.maxMessageLength) return;
    onSend(trimmed);
    setText('');
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [text, isLoading, disabled, onSend]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    // Auto-resize
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }, []);

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      setText(transcript);
    },
    [],
  );

  return (
    <div className="shrink-0 border-t border-ivory-200 bg-white px-3 py-2">
      <div className="flex items-end gap-2">
        {/* Voice button */}
        {FEATURES.voice && (
          <VoiceControls
            onTranscript={handleVoiceTranscript}
            compact
          />
        )}

        {/* Text input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            rows={1}
            maxLength={CHAT_CONFIG.maxMessageLength}
            disabled={isLoading || disabled}
            className={cn(
              'w-full resize-none rounded-xl border border-brown-200 bg-ivory-50 px-4 py-2.5 text-sm text-brown-900',
              'placeholder:text-charcoal-400',
              'focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors',
            )}
            aria-label="Message Camille"
          />
        </div>

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!text.trim() || isLoading || disabled}
          className={cn(
            'shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150',
            text.trim() && !isLoading
              ? 'bg-brand-primary text-white hover:bg-brown-800 active:bg-brown-900'
              : 'bg-ivory-200 text-charcoal-400 cursor-not-allowed',
          )}
          aria-label="Send message"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19V5m0 0l-7 7m7-7l7 7" />
          </svg>
        </button>
      </div>

      {/* Character count near limit */}
      {text.length > CHAT_CONFIG.maxMessageLength * 0.8 && (
        <div className="text-right mt-1">
          <span className={cn(
            'text-2xs',
            text.length >= CHAT_CONFIG.maxMessageLength ? 'text-red-500' : 'text-charcoal-400',
          )}>
            {text.length}/{CHAT_CONFIG.maxMessageLength}
          </span>
        </div>
      )}
    </div>
  );
}
