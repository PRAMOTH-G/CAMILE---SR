/**
 * Voice Service – Browser Speech API Integration
 *
 * Uses the browser's built-in Web Speech API for speech recognition
 * and speech synthesis. Provides clean abstractions over the messy
 * browser APIs with proper error handling and state management.
 *
 * IMPORTANT: Sensitive order/personal details must NOT be auto-spoken.
 */
import type { VoiceSettings, VoiceState } from '@/types';

type VoiceStateListener = (state: VoiceState) => void;
type TranscriptListener = (transcript: string, isFinal: boolean) => void;
type ErrorListener = (error: string) => void;

// ─── Speech Recognition ───────────────────────────────────────────────────────
class SpeechRecognitionService {
  private recognition: SpeechRecognition | null = null;
  private isSupported: boolean = false;
  private onStateChange: VoiceStateListener | null = null;
  private onTranscript: TranscriptListener | null = null;
  private onError: ErrorListener | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognitionAPI =
        window.SpeechRecognition ?? (window as Window & { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;
      if (SpeechRecognitionAPI) {
        this.isSupported = true;
        this.recognition = new SpeechRecognitionAPI();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-IN';
        this.recognition.maxAlternatives = 1;
        this.bindEvents();
      }
    }
  }

  get supported(): boolean {
    return this.isSupported;
  }

  setListeners(listeners: {
    onStateChange?: VoiceStateListener;
    onTranscript?: TranscriptListener;
    onError?: ErrorListener;
  }) {
    this.onStateChange = listeners.onStateChange ?? null;
    this.onTranscript = listeners.onTranscript ?? null;
    this.onError = listeners.onError ?? null;
  }

  private bindEvents() {
    if (!this.recognition) return;

    this.recognition.onstart = () => {
      this.onStateChange?.('listening');
    };

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        this.onTranscript?.(finalTranscript.trim(), true);
      } else if (interimTranscript) {
        this.onTranscript?.(interimTranscript.trim(), false);
      }
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      let message = 'Voice recognition error.';
      switch (event.error) {
        case 'not-allowed':
          message = 'Microphone permission denied. Please allow microphone access.';
          break;
        case 'no-speech':
          message = 'No speech detected. Please try again.';
          break;
        case 'audio-capture':
          message = 'No microphone detected.';
          break;
        case 'network':
          message = 'Network error during voice recognition.';
          break;
        case 'aborted':
          return; // Intentional abort, no error
      }
      this.onStateChange?.('error');
      this.onError?.(message);
    };

    this.recognition.onend = () => {
      this.onStateChange?.('idle');
    };
  }

  start(): boolean {
    if (!this.recognition || !this.isSupported) {
      this.onError?.('Voice input is not supported in your browser.');
      return false;
    }
    try {
      this.recognition.start();
      return true;
    } catch {
      this.onError?.('Unable to start voice input. Please try again.');
      return false;
    }
  }

  stop() {
    this.recognition?.stop();
  }

  abort() {
    this.recognition?.abort();
  }
}

// ─── Speech Synthesis ─────────────────────────────────────────────────────────
class SpeechSynthesisService {
  private synth: SpeechSynthesis | null = null;
  private isSupported: boolean = false;
  private settings: VoiceSettings = {
    enabled: true,
    autoSpeak: false,
    rate: 0.95,
    pitch: 1.0,
    volume: 0.9,
  };
  private onStateChange: VoiceStateListener | null = null;

  constructor() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.isSupported = true;
      this.synth = window.speechSynthesis;
    }
  }

  get supported(): boolean {
    return this.isSupported;
  }

  setSettings(settings: Partial<VoiceSettings>) {
    this.settings = { ...this.settings, ...settings };
  }

  setStateListener(listener: VoiceStateListener) {
    this.onStateChange = listener;
  }

  getAvailableVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices().filter(v => v.lang.startsWith('en'));
  }

  speak(text: string): void {
    if (!this.synth || !this.isSupported || !this.settings.enabled) return;

    // Cancel any ongoing speech
    this.synth.cancel();

    // Sanitize text — no sensitive data
    const sanitized = text.replace(/[₹$€£¥]/g, '').substring(0, 500);

    const utterance = new SpeechSynthesisUtterance(sanitized);
    utterance.rate = this.settings.rate ?? 0.95;
    utterance.pitch = this.settings.pitch ?? 1.0;
    utterance.volume = this.settings.volume ?? 0.9;
    utterance.lang = 'en-IN';

    // Prefer Indian English voice if available
    const voices = this.getAvailableVoices();
    const indianVoice = voices.find(v => v.lang === 'en-IN') ?? voices.find(v => v.lang.startsWith('en-GB')) ?? null;
    if (indianVoice) utterance.voice = indianVoice;

    utterance.onstart = () => this.onStateChange?.('speaking');
    utterance.onend = () => this.onStateChange?.('idle');
    utterance.onerror = () => this.onStateChange?.('idle');

    this.synth.speak(utterance);
    this.onStateChange?.('speaking');
  }

  stop(): void {
    this.synth?.cancel();
    this.onStateChange?.('idle');
  }

  get speaking(): boolean {
    return this.synth?.speaking ?? false;
  }
}

// ─── Singleton Exports ────────────────────────────────────────────────────────
export const speechRecognition = new SpeechRecognitionService();
export const speechSynthesis = new SpeechSynthesisService();

export function isSpeechRecognitionSupported(): boolean {
  return speechRecognition.supported;
}

export function isSpeechSynthesisSupported(): boolean {
  return speechSynthesis.supported;
}
