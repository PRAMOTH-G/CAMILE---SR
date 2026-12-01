'use client';
import React from 'react';
import { cn, formatRelativeTime } from '@/utils';
import { Avatar } from '@/components/ui';
import type { ChatMessage, QuickReply } from '@/types';

interface ChatBubbleProps {
  message: ChatMessage;
  onQuickReply?: (value: string) => void;
}

export function ChatBubble({ message, onQuickReply }: ChatBubbleProps) {
  const isUser = message.role === 'user';
  const isError = message.type === 'error';

  return (
    <div
      className={cn(
        'flex gap-2 px-4 py-1.5 animate-fade-in',
        isUser ? 'flex-row-reverse' : 'flex-row',
      )}
    >
      {!isUser && (
        <Avatar
          fallback="C"
          size="sm"
          className="shrink-0 mt-1 bg-brand-primary text-white w-7 h-7 text-xs"
        />
      )}

      <div className={cn('flex flex-col max-w-[80%]', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
            isUser
              ? 'bg-brand-primary text-white rounded-br-md'
              : isError
                ? 'bg-red-50 text-red-800 border border-red-200 rounded-bl-md'
                : 'bg-ivory-100 text-brown-900 rounded-bl-md',
          )}
        >
          {message.content}
        </div>

        {/* Quick Reply Buttons */}
        {message.quickReplies && message.quickReplies.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {message.quickReplies.map((qr: QuickReply) => (
              <button
                key={qr.id}
                onClick={() => onQuickReply?.(qr.value)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium',
                  'border border-brown-200 text-brown-700 bg-white',
                  'hover:bg-ivory-100 transition-colors',
                )}
              >
                {qr.label}
              </button>
            ))}
          </div>
        )}

        <span className="text-2xs text-charcoal-400 mt-1 px-1">
          {formatRelativeTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}

// ─── Streaming Bubble ─────────────────────────────────────────────────────────
interface StreamingBubbleProps {
  text: string;
}

export function StreamingBubble({ text }: StreamingBubbleProps) {
  return (
    <div className="flex gap-2 px-4 py-1.5">
      <Avatar
        fallback="C"
        size="sm"
        className="shrink-0 mt-1 bg-brand-primary text-white w-7 h-7 text-xs"
      />
      <div className="max-w-[80%]">
        <div className="bg-ivory-100 text-brown-900 rounded-2xl rounded-bl-md px-4 py-2.5 text-sm leading-relaxed">
          {text}
          <span className="inline-block w-1.5 h-4 bg-brand-primary/60 ml-0.5 animate-pulse-soft" />
        </div>
      </div>
    </div>
  );
}
