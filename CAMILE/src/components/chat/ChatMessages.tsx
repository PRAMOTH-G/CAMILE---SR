'use client';
import React, { useRef, useEffect } from 'react';
import { cn } from '@/utils';
import { CHAT_CONFIG, BRAND } from '@/config';
import type { ChatMessage } from '@/types';
import { ChatBubble, StreamingBubble } from './ChatBubble';
import { TypingIndicator } from './TypingIndicator';
import { QuickActions } from './QuickActions';
import { Avatar } from '@/components/ui';
import { ProductCard } from '@/components/products/ProductCard';

interface ChatMessagesProps {
  messages: ChatMessage[];
  isLoading: boolean;
  isStreaming: boolean;
  streamingText: string;
  onQuickAction: (intent: string) => void;
  onQuickReply: (value: string) => void;
  onAddToCart?: (productId: string, variantId: string) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export function ChatMessages({
  messages,
  isLoading,
  isStreaming,
  streamingText,
  onQuickAction,
  onQuickReply,
  onAddToCart,
  messagesEndRef,
}: ChatMessagesProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText, isLoading, messagesEndRef]);

  const showWelcome = messages.length === 0 && !isLoading && !isStreaming;

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto overscroll-contain scroll-smooth"
      role="log"
      aria-label="Conversation"
      aria-live="polite"
    >
      {showWelcome && (
        <div className="px-4 pt-6 pb-2">
          <div className="flex flex-col items-center text-center mb-6">
            <Avatar
              fallback="C"
              size="lg"
              className="bg-brand-primary text-white mb-3"
            />
            <h3 className="text-lg font-display font-semibold text-brown-900 mb-1">
              {BRAND.assistantName}
            </h3>
            <p className="text-sm text-charcoal-500 max-w-xs leading-relaxed">
              {CHAT_CONFIG.welcomeMessage}
            </p>
          </div>
          <QuickActions onAction={onQuickAction} />
        </div>
      )}

      {messages.map((msg) => (
        <React.Fragment key={msg.id}>
          <ChatBubble message={msg} onQuickReply={onQuickReply} />
          {/* Render product recommendations inline */}
          {msg.products && msg.products.length > 0 && (
            <div className="px-4 py-2">
              <div className="flex overflow-x-auto gap-3 pb-2 snap-x snap-mandatory scrollbar-hide">
                {msg.products.map((product) => (
                  <div key={product.id} className="snap-start shrink-0 w-56">
                    <ProductCard
                      product={product}
                      compact
                      onAddToCart={onAddToCart}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </React.Fragment>
      ))}

      {isStreaming && streamingText && <StreamingBubble text={streamingText} />}
      {isLoading && !isStreaming && <TypingIndicator />}

      <div ref={messagesEndRef} className="h-1" />
    </div>
  );
}
