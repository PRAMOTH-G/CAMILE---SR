'use client';

/**
 * Embed page – stripped-down shell for the embed.js iframe integration.
 * No navigation, no footer — just the Camille concierge UI.
 * Receives postMessage context from the host site.
 */
import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useUIStore } from '@/store/uiStore';
import { useChatStore } from '@/store/chatStore';

// Load ChatPanel without SSR (uses browser APIs)
const ChatPanel = dynamic(
  () => import('@/components/chat/ChatPanel').then(m => ({ default: m.ChatPanel })),
  { ssr: false }
);

export default function EmbedPage() {
  const setCurrentPage = useUIStore((s) => s.setCurrentPage);
  const setCurrentProductId = useUIStore((s) => s.setCurrentProductId);
  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const setPanelState = useChatStore((s) => s.setPanelState);

  // Listen for postMessage events from the host website
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (typeof event.data !== 'object' || !event.data) return;
      const { type, payload } = event.data as { type: string; payload?: Record<string, unknown> };

      switch (type) {
        case 'CAMILLE_OPEN':
          setPanelState('open');
          break;
        case 'CAMILLE_CLOSE':
          setPanelState('closed');
          break;
        case 'CAMILLE_SET_CONTEXT':
          if (payload?.page) setCurrentPage(String(payload.page));
          if (payload?.productId !== undefined)
            setCurrentProductId(payload.productId ? String(payload.productId) : null);
          break;
        case 'CAMILLE_OPEN_CART':
          setCartOpen(true);
          break;
        default:
          break;
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [setPanelState, setCurrentPage, setCurrentProductId, setCartOpen]);

  // Notify host that embed is ready
  useEffect(() => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'CAMILLE_READY' }, '*');
    }
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-transparent" style={{ colorScheme: 'light' }}>
      <ChatPanel />
    </div>
  );
}
