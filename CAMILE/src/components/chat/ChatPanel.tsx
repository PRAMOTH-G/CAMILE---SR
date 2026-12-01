'use client';
import React from 'react';
import { cn } from '@/utils';
import { useChat } from '@/hooks/useChat';
import { useCartStore } from '@/store/cartStore';
import { useFitStore } from '@/store/fitStore';
import { useUIStore } from '@/store/uiStore';
import { FloatingButton } from './FloatingButton';
import { ChatHeader } from './ChatHeader';
import { ChatMessages } from './ChatMessages';
import { ChatInput } from './ChatInput';
import { FitQuestionnaire } from '@/components/fit/FitQuestionnaire';
import { FitResultDisplay } from '@/components/fit/FitResult';
import { OrderTracker } from '@/components/orders/OrderTracker';
import { ReturnRequest } from '@/components/returns/ReturnRequest';
import { SupportTicketForm } from '@/components/support/SupportTicketForm';
import type { ChatPanelState } from '@/types';

export function ChatPanel({ embedMode = false }: { embedMode?: boolean }) {
  const {
    messages,
    isLoading,
    isStreaming,
    streamingText,
    panelState,
    activeWorkflow,
    messagesEndRef,
    sendMessage,
    handleQuickAction,
    resetConversation,
    setPanelState,
    togglePanel,
    setActiveWorkflow,
  } = useChat();

  const { addItem } = useCartStore();
  const fitStore = useFitStore();
  const addToast = useUIStore((s) => s.addToast);
  const isMobile = useUIStore((s) => s.isMobile);

  const isOpen = panelState !== 'closed';
  const isExpanded = panelState === 'expanded' || panelState === 'fullscreen';

  const handleAddToCart = async (productId: string, variantId: string) => {
    const success = await addItem({ productId, variantId, quantity: 1 });
    if (success) {
      addToast('Added to cart', 'success');
    } else {
      addToast('Unable to add to cart', 'error');
    }
  };

  const handleWorkflowClose = () => {
    setActiveWorkflow(null);
  };

  // Panel size classes
  const panelClasses = cn(
    'fixed z-50 bg-white flex flex-col overflow-hidden transition-all duration-300 ease-brand-ease',
    // Mobile: full-screen
    isMobile && isOpen && 'inset-0 rounded-none',
    // Desktop: floating panel
    !isMobile && isOpen && !isExpanded && 'bottom-24 right-6 w-[400px] h-[600px] max-h-[80vh] rounded-2xl shadow-chat border border-ivory-200',
    // Desktop expanded
    !isMobile && isExpanded && 'bottom-6 right-6 w-[560px] h-[85vh] rounded-2xl shadow-chat border border-ivory-200',
    // Hidden
    !isOpen && 'hidden',
  );

  return (
    <>
      {/* Floating entry button */}
      <FloatingButton
        onClick={togglePanel}
        isOpen={isOpen}
      />

      {/* Chat panel */}
      {isOpen && (
        <div
          className={panelClasses}
          role="complementary"
          aria-label="Camille AI Assistant"
        >
          {/* Header */}
          <ChatHeader
            panelState={panelState}
            onMinimize={() => setPanelState('open')}
            onExpand={() => setPanelState('expanded')}
            onClose={() => setPanelState('closed')}
            onReset={resetConversation}
          />

          {/* Active workflow overlays */}
          {activeWorkflow?.startsWith('fit_') && activeWorkflow !== 'fit_result' && (
            <div className="flex-1 overflow-y-auto">
              <FitQuestionnaire
                onComplete={() => setActiveWorkflow(null)}
                onCancel={handleWorkflowClose}
              />
            </div>
          )}

          {activeWorkflow === 'fit_result' && fitStore.result && (
            <div className="flex-1 overflow-y-auto">
              <FitResultDisplay
                result={fitStore.result}
                onAddToCart={handleAddToCart}
                onShopRecommended={() => { handleQuickAction('product_explore'); handleWorkflowClose(); }}
                onNewFitting={() => { fitStore.resetFit(); setActiveWorkflow('fit_intro'); }}
              />
            </div>
          )}

          {activeWorkflow?.startsWith('order_') && (
            <div className="flex-1 overflow-y-auto">
              <OrderTracker onClose={handleWorkflowClose} />
            </div>
          )}

          {activeWorkflow?.startsWith('return_') && (
            <div className="flex-1 overflow-y-auto">
              <ReturnRequest onClose={handleWorkflowClose} />
            </div>
          )}

          {activeWorkflow?.startsWith('support_') && (
            <div className="flex-1 overflow-y-auto">
              <SupportTicketForm onClose={handleWorkflowClose} />
            </div>
          )}

          {/* Main chat messages (shown when no active workflow) */}
          {!activeWorkflow && (
            <ChatMessages
              messages={messages}
              isLoading={isLoading}
              isStreaming={isStreaming}
              streamingText={streamingText}
              onQuickAction={handleQuickAction}
              onQuickReply={sendMessage}
              onAddToCart={handleAddToCart}
              messagesEndRef={messagesEndRef}
            />
          )}

          {/* Input */}
          <ChatInput
            onSend={sendMessage}
            isLoading={isLoading || isStreaming}
            disabled={false}
          />
        </div>
      )}
    </>
  );
}
