'use client';
import React from 'react';
import { cn } from '@/utils';

interface FloatingButtonProps {
  onClick: () => void;
  isOpen: boolean;
  unreadCount?: number;
}

export function FloatingButton({ onClick, isOpen, unreadCount }: FloatingButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-float',
        'flex items-center justify-center transition-all duration-300 ease-brand-ease',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2',
        'hover:scale-105 active:scale-95',
        isOpen
          ? 'bg-charcoal-800 rotate-0'
          : 'bg-brand-primary hover:bg-brown-800',
      )}
      aria-label={isOpen ? 'Close Camille' : 'Open Camille assistant'}
      aria-expanded={isOpen}
    >
      {isOpen ? (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ) : (
        <>
          <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          {!!unreadCount && unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-muted-500 text-white text-2xs font-bold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </>
      )}
    </button>
  );
}
