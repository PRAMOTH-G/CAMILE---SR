'use client';
import React from 'react';
import { cn } from '@/utils';

export function TypingIndicator({ className }: { className?: string }) {
  return (
    <div
      className={cn('flex items-center gap-1 px-4 py-3', className)}
      role="status"
      aria-label="Camille is typing"
    >
      <div className="flex items-end gap-2 max-w-[85%]">
        <div className="bg-ivory-100 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-brown-400 animate-bounce-soft [animation-delay:0ms]" />
          <span className="w-2 h-2 rounded-full bg-brown-400 animate-bounce-soft [animation-delay:200ms]" />
          <span className="w-2 h-2 rounded-full bg-brown-400 animate-bounce-soft [animation-delay:400ms]" />
        </div>
      </div>
    </div>
  );
}
