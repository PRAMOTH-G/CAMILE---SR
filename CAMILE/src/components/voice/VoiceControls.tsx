'use client';
import React, { useCallback } from 'react';
import { useVoice } from '@/hooks/useVoice';
import { cn } from '@/utils';

interface VoiceControlsProps {
  onTranscript: (transcript: string) => void;
  compact?: boolean;
}

export function VoiceControls({ onTranscript, compact }: VoiceControlsProps) {
  const {
    voiceState,
    transcript,
    interimTranscript,
    isSupported,
    isEnabled,
    error,
    startListening,
    stopListening,
    clearError,
  } = useVoice();

  const handleToggle = useCallback(() => {
    if (voiceState === 'listening') {
      stopListening();
    } else {
      clearError();
      startListening();
    }
  }, [voiceState, startListening, stopListening, clearError]);

  // Send final transcript to parent
  React.useEffect(() => {
    if (transcript) {
      onTranscript(transcript);
    }
  }, [transcript, onTranscript]);

  if (!isSupported || !isEnabled) return null;

  if (compact) {
    return (
      <button
        onClick={handleToggle}
        className={cn(
          'shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150',
          voiceState === 'listening'
            ? 'bg-red-100 text-red-600 animate-pulse-soft'
            : voiceState === 'error'
              ? 'bg-red-50 text-red-400'
              : 'bg-ivory-100 text-brown-500 hover:bg-ivory-200 hover:text-brown-700',
        )}
        aria-label={voiceState === 'listening' ? 'Stop recording' : 'Start voice input'}
        title={error ?? (voiceState === 'listening' ? 'Listening...' : 'Voice input')}
      >
        {voiceState === 'listening' ? (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
      </button>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 p-4">
      {/* State indicator */}
      <div className="flex items-center gap-2 text-sm text-charcoal-500">
        {voiceState === 'idle' && 'Tap to speak'}
        {voiceState === 'listening' && (
          <span className="flex items-center gap-2 text-brand-primary font-medium">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse-soft" />
            Listening...
          </span>
        )}
        {voiceState === 'processing' && 'Processing...'}
        {voiceState === 'speaking' && 'Speaking...'}
        {voiceState === 'error' && (
          <span className="text-red-600 text-xs">{error}</span>
        )}
      </div>

      {/* Interim transcript preview */}
      {interimTranscript && (
        <div className="bg-ivory-50 rounded-lg px-3 py-2 text-sm text-charcoal-600 italic max-w-xs text-center">
          {interimTranscript}
        </div>
      )}

      {/* Mic button */}
      <button
        onClick={handleToggle}
        className={cn(
          'w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          voiceState === 'listening'
            ? 'bg-red-500 text-white scale-110 shadow-lg focus-visible:ring-red-400'
            : 'bg-brand-primary text-white hover:bg-brown-800 focus-visible:ring-brand-primary',
        )}
        aria-label={voiceState === 'listening' ? 'Stop recording' : 'Start voice input'}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </button>
    </div>
  );
}
