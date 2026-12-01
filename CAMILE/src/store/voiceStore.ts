/**
 * Voice Store – Zustand state management for voice interaction.
 */
import { create } from 'zustand';
import type { VoiceState, VoiceSettings } from '@/types';

interface VoiceStoreState {
  voiceState: VoiceState;
  transcript: string;
  interimTranscript: string;
  settings: VoiceSettings;
  error: string | null;

  setVoiceState: (state: VoiceState) => void;
  setTranscript: (transcript: string) => void;
  setInterimTranscript: (interim: string) => void;
  updateSettings: (settings: Partial<VoiceSettings>) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useVoiceStore = create<VoiceStoreState>((set) => ({
  voiceState: 'idle',
  transcript: '',
  interimTranscript: '',
  settings: {
    enabled: true,
    autoSpeak: false,
    rate: 0.95,
    pitch: 1.0,
    volume: 0.9,
  },
  error: null,

  setVoiceState: (voiceState) => set({ voiceState }),
  setTranscript: (transcript) => set({ transcript }),
  setInterimTranscript: (interimTranscript) => set({ interimTranscript }),
  updateSettings: (partial) =>
    set((s) => ({ settings: { ...s.settings, ...partial } })),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      voiceState: 'idle',
      transcript: '',
      interimTranscript: '',
      error: null,
    }),
}));
