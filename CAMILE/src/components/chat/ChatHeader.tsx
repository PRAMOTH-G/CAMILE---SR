'use client';
import React from 'react';
import { cn } from '@/utils';
import { BRAND, FEATURES } from '@/config';
import { Avatar, DevModeBanner } from '@/components/ui';
import type { ChatPanelState } from '@/types';

interface ChatHeaderProps {
  panelState: ChatPanelState;
  onMinimize: () => void;
  onExpand: () => void;
  onClose: () => void;
  onReset: () => void;
  isOnline?: boolean;
}

export function ChatHeader({
  panelState,
  onMinimize,
  onExpand,
  onClose,
  onReset,
  isOnline = true,
}: ChatHeaderProps) {
  return (
    <div className="shrink-0">
      {FEATURES.devMockMode && <DevModeBanner />}
      <div className="flex items-center justify-between px-4 py-3 bg-brand-primary text-white">
        <div className="flex items-center gap-3">
          <Avatar
            fallback="C"
            size="sm"
            className="bg-white/20 text-white"
          />
          <div>
            <h2 className="text-sm font-semibold leading-tight font-display">
              {BRAND.assistantName}
            </h2>
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  'w-1.5 h-1.5 rounded-full',
                  isOnline ? 'bg-green-400' : 'bg-charcoal-400',
                )}
              />
              <span className="text-2xs text-white/70">
                {isOnline ? `${BRAND.name} Assistant` : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Reset conversation */}
          <button
            onClick={onReset}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Reset conversation"
            title="Reset conversation"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>

          {/* Expand / minimize */}
          {panelState !== 'fullscreen' && (
            <button
              onClick={panelState === 'expanded' ? onMinimize : onExpand}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              aria-label={panelState === 'expanded' ? 'Minimize' : 'Expand'}
            >
              {panelState === 'expanded' ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              )}
            </button>
          )}

          {/* Close */}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close assistant"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
