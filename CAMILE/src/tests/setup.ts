/// <reference types="vitest/globals" />
import '@testing-library/jest-dom';
// Mock window.SpeechRecognition for voice tests
Object.defineProperty(window, 'SpeechRecognition', { value: undefined, writable: true });
Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, writable: true });
Object.defineProperty(window, 'speechSynthesis', {
  value: { speak: vi.fn(), cancel: vi.fn(), speaking: false, getVoices: () => [] },
  writable: true,
});
// Mock sessionStorage
const sessionStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(window, 'sessionStorage', { value: sessionStorageMock });
