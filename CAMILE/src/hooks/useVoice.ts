/**
 * useVoice – React hook for speech recognition and synthesis.
 */
'use client';
import { useCallback, useEffect, useRef } from 'react';
import { useVoiceStore } from '@/store/voiceStore';
import {
  speechRecognition,
  speechSynthesis,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
} from '@/services/voiceService';
import { FEATURES } from '@/config';

export function useVoice() {
  const store = useVoiceStore();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || typeof window === 'undefined') return;
    initialized.current = true;

    speechRecognition.setListeners({
      onStateChange: (state) => store.setVoiceState(state),
      onTranscript: (transcript, isFinal) => {
        if (isFinal) {
          store.setTranscript(transcript);
          store.setInterimTranscript('');
        } else {
          store.setInterimTranscript(transcript);
        }
      },
      onError: (error) => store.setError(error),
    });

    speechSynthesis.setStateListener((state) => {
      if (state === 'speaking') store.setVoiceState('speaking');
      if (state === 'idle' && store.voiceState === 'speaking') store.setVoiceState('idle');
    });
  }, [store]);

  const startListening = useCallback(() => {
    if (!isSpeechRecognitionSupported()) {
      store.setError('Voice input is not supported in this browser.');
      return false;
    }
    store.setTranscript('');
    store.setInterimTranscript('');
    store.setError(null);
    return speechRecognition.start();
  }, [store]);

  const stopListening = useCallback(() => {
    speechRecognition.stop();
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!isSpeechSynthesisSupported() || !store.settings.enabled) return;
      speechSynthesis.speak(text);
    },
    [store.settings.enabled],
  );

  const stopSpeaking = useCallback(() => {
    speechSynthesis.stop();
  }, []);

  return {
    voiceState: store.voiceState,
    transcript: store.transcript,
    interimTranscript: store.interimTranscript,
    settings: store.settings,
    error: store.error,
    isSupported: isSpeechRecognitionSupported(),
    isSynthesisSupported: isSpeechSynthesisSupported(),
    isEnabled: FEATURES.voice && store.settings.enabled,

    startListening,
    stopListening,
    speak,
    stopSpeaking,
    updateSettings: store.updateSettings,
    clearError: () => store.setError(null),
    reset: store.reset,
  };
}
