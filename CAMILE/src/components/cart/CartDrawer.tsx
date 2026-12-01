'use client';

import React, { useEffect, useRef } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useUIStore } from '@/store/uiStore';
import { formatCurrency } from '@/utils';
import { Button, Spinner, Badge } from '@/components/ui';
import * as cartService from '@/services/cartService';
import Image from 'next/image';

// ─── CartDrawer ───────────────────────────────────────────────────────────────

export default function CartDrawer() {
  const { cart, isLoading, error, removeItem, updateQuantity, fetchCart } = useCartStore();
  const { isCartOpen, setCartOpen } = useUIStore();
  const drawerRef = useRef<HTMLDivElement>(null);

  // Load cart when drawer opens
  useEffect(() => {
    if (isCartOpen) {
      fetchCart();
    }
  }, [isCartOpen, fetchCart]);

  // Close on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) setCartOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isCartOpen, setCartOpen]);

  // Focus trap — move focus into drawer when it opens
  useEffect(() => {
    if (isCartOpen && drawerRef.current) {
      const firstFocusable = drawerRef.current.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }
  }, [isCartOpen]);

  const handleCheckout = () => {
    if (!cart?.id) return;
    const url = cartService.getCheckoutUrl(cart.id);
    window.location.href = url;
  };

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        className={[
          'fixed inset-0 z-40 bg-brand-charcoal/40 backdrop-blur-sm transition-opacity duration-300',
          isCartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
        aria-hidden="true"
        onClick={() => setCartOpen(false)}
      />

      {/* ── Drawer ── */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={[
          'fixed top-0 right-0 z-50 h-full w-full max-w-sm bg-brand-ivory shadow-2xl',
          'flex flex-col transition-transform duration-300 ease-in-out',
          isCartOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-brand-champagne px-6 py-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-lg font-semibold text-brand-charcoal tracking-wide">
              Your Cart
            </h2>
            {cart && cart.itemCount > 0 && (
              <Badge variant="default">{cart.itemCount}</Badge>
            )}
          </div>
          <button
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="rounded-full p-1.5 text-brand-muted hover:bg-brand-cream hover:text-brand-charcoal transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {isLoading && (
            <div className="flex justify-center py-16">
              <Spinner size="md" />
            </div>
          )}

          {!isLoading && error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {!isLoading && !error && isEmpty && (
            <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
              <div className="rounded-full bg-brand-cream p-6">
                <svg className="h-10 w-10 text-brand-champagne" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
              </div>
              <div>
                <p className="font-display text-base font-medium text-brand-charcoal">Your cart is empty</p>
                <p className="mt-1 text-sm text-brand-muted">Ask Camille to help you discover the perfect fit.</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCartOpen(false)}
              >
                Continue Shopping
              </Button>
            </div>
          )}

          {!isLoading && !error && !isEmpty && (
            <ul className="divide-y divide-brand-champagne/60 space-y-0" aria-label="Cart items">
              {cart!.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-5">
                  {/* Image */}
                  <div className="relative h-20 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-brand-cream">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-brand-champagne">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-brand-charcoal leading-snug truncate">{item.name}</p>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      {item.size} · {item.colour}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-brand-brown">
                      {formatCurrency(item.price * item.quantity)}
                    </p>

                    {/* Quantity controls */}
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        aria-label="Decrease quantity"
                        onClick={() =>
                          item.quantity > 1
                            ? updateQuantity(item.id, item.quantity - 1)
                            : removeItem(item.id)
                        }
                        className="flex h-6 w-6 items-center justify-center rounded border border-brand-champagne bg-white text-brand-muted hover:border-brand-brown hover:text-brand-brown transition-colors text-sm"
                      >
                        {item.quantity === 1 ? (
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        ) : (
                          '−'
                        )}
                      </button>
                      <span className="w-6 text-center text-sm text-brand-charcoal tabular-nums">{item.quantity}</span>
                      <button
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-brand-champagne bg-white text-brand-muted hover:border-brand-brown hover:text-brand-brown transition-colors text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer — only when cart has items */}
        {!isEmpty && !isLoading && (
          <div className="border-t border-brand-champagne bg-white px-6 py-5 space-y-4">
            {/* Subtotal */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-brand-muted">Subtotal ({cart!.itemCount} {cart!.itemCount === 1 ? 'item' : 'items'})</span>
              <span className="font-medium text-brand-charcoal">{formatCurrency(cart!.subtotal)}</span>
            </div>
            {cart?.discount && cart.discount > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-green-700">Discount</span>
                <span className="text-green-700">−{formatCurrency(cart.discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between font-semibold">
              <span className="text-brand-charcoal">Total</span>
              <span className="text-brand-brown text-base">{formatCurrency(cart!.total)}</span>
            </div>
            <p className="text-xs text-brand-muted">Shipping and taxes calculated at checkout.</p>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={handleCheckout}
              isLoading={isLoading}
            >
              Proceed to Checkout
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => setCartOpen(false)}
            >
              Continue Shopping
            </Button>
          </div>
        )}
      </aside>
    </>
  );
}
