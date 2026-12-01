'use client';
import dynamic from 'next/dynamic';
import { BRAND, FEATURES } from '@/config';
import { useUIStore } from '@/store/uiStore';
import { useChatStore } from '@/store/chatStore';

// Dynamic imports to avoid SSR issues with browser APIs
const ChatPanel = dynamic(() => import('@/components/chat/ChatPanel').then(m => ({ default: m.ChatPanel })), { ssr: false });
const CartDrawer = dynamic(() => import('@/components/cart/CartDrawer'), { ssr: false });

// ─── Mood categories ──────────────────────────────────────────────────────────
const MOODS = [
  { emoji: '💪', label: 'Confident & Powerful', query: 'structured support bra for confidence' },
  { emoji: '☁️', label: 'Soft & Comfortable', query: 'soft comfortable wireless everyday bra' },
  { emoji: '🌹', label: 'Romantic & Special', query: 'lace lingerie set romantic evening' },
  { emoji: '⚡', label: 'Active & Free', query: 'sports bra high impact active workout' },
  { emoji: '✨', label: 'Luxury & Indulgent', query: 'luxury velvet silk premium lingerie' },
];

// ─── Product categories ───────────────────────────────────────────────────────
const CATEGORIES = [
  { id: 'tshirt-bra',    name: 'T-Shirt Bras',   desc: 'Seamless everyday comfort',   emoji: '👕' },
  { id: 'sports-bra',   name: 'Sports Bras',     desc: 'Active performance support',  emoji: '🏃' },
  { id: 'bralette',     name: 'Bralettes',       desc: 'Wire-free feminine styles',   emoji: '🌸' },
  { id: 'panties',      name: 'Panties',         desc: 'All-day fit & comfort',       emoji: '✦' },
  { id: 'lingerie-set', name: 'Lingerie Sets',   desc: 'Complete collections',        emoji: '🎀' },
];

export default function HomePage() {
  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const setPanelState = useChatStore((s) => s.setPanelState);

  const handleMoodClick = (query: string) => {
    setPanelState('open');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('camille:send', { detail: { message: query } }));
    }, 300);
  };

  return (
    <main className="min-h-screen bg-brand-ivory">

      {/* ─── Header ───────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-brand-champagne">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <h1 className="text-xl font-display font-bold text-brand-brown tracking-widest">
              {BRAND.name.toUpperCase()}
            </h1>

            {/* Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {['New In', 'Bras', 'Bralettes', 'Panties', 'Sets', 'Sale'].map(item => (
                <a key={item} href="#" className="text-sm text-brand-muted hover:text-brand-brown transition-colors font-medium">
                  {item}
                </a>
              ))}
            </nav>

            {/* Icons */}
            <div className="flex items-center gap-4">
              <button aria-label="Search" className="text-brand-muted hover:text-brand-brown transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
              <button aria-label="Account" className="text-brand-muted hover:text-brand-brown transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>
                {/* Cart */}
              <button
                aria-label="Open cart"
                onClick={() => setCartOpen(true)}
                className="relative text-brand-muted hover:text-brand-brown transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ─── Dev mode banner ───────────────────────────────────────────────── */}
      {FEATURES.devMockMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center">
          <p className="text-xs text-amber-700 font-medium">
            ⚠ DEV MODE — All products, AI responses and orders are simulated. Not real data.
          </p>
        </div>
      )}

      {/* ─── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="bg-gradient-to-br from-brand-champagne/30 via-brand-ivory to-brand-cream/50 py-20 sm:py-32">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-brand-muted mb-5 font-medium">
              Premium Indian Innerwear — Est. 2024
            </p>
            <h2 className="text-4xl sm:text-6xl font-display font-bold text-brand-charcoal mb-6 leading-tight">
              Elegance in
              <br />
              <span className="text-brand-brown">Every Detail</span>
            </h2>
            <p className="text-base sm:text-lg text-brand-muted max-w-xl mx-auto mb-10 leading-relaxed">
              Discover your perfect fit with Camille, your personal AI shopping assistant.
              Premium comfort, crafted for the modern Indian woman.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="#shop"
                className="inline-flex items-center justify-center px-7 py-3 bg-brand-brown text-white text-sm font-semibold rounded-xl hover:bg-brand-brown-dark transition-colors"
              >
                Shop Collection
              </a>
              <button
                onClick={() => handleMoodClick('Find my perfect bra fit')}
                className="inline-flex items-center justify-center px-7 py-3 border border-brand-champagne text-brand-brown text-sm font-semibold rounded-xl hover:bg-brand-cream transition-colors"
              >
                ✦ Find My Fit with Camille
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Mood Shopping ────────────────────────────────────────────────── */}
      <section className="py-16 bg-white border-y border-brand-champagne">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.3em] text-brand-muted mb-2 font-medium">New</p>
            <h3 className="text-2xl sm:text-3xl font-display font-semibold text-brand-charcoal mb-3">
              How do you want to feel today?
            </h3>
            <p className="text-sm text-brand-muted max-w-md mx-auto">
              Tell Camille your mood and she will curate the perfect collection for you.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {MOODS.map((mood) => (
              <button
                key={mood.label}
                onClick={() => handleMoodClick(mood.query)}
                className="group flex items-center gap-2.5 px-5 py-3 bg-brand-cream rounded-full border border-brand-champagne hover:border-brand-brown hover:bg-brand-ivory hover:shadow-sm transition-all text-sm font-medium text-brand-charcoal"
              >
                <span className="text-lg group-hover:scale-110 transition-transform">{mood.emoji}</span>
                <span>{mood.label}</span>
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-brand-muted mt-6">
            Powered by Camille AI — click any mood to open your personal concierge
          </p>
        </div>
      </section>

      {/* ─── Shop by Category ─────────────────────────────────────────────── */}
      <section id="shop" className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-2xl sm:text-3xl font-display font-semibold text-brand-charcoal text-center mb-10">
            Shop by Category
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleMoodClick(`Show me ${cat.name}`)}
                className="group bg-white rounded-2xl border border-brand-champagne p-6 text-center hover:shadow-md hover:border-brand-brown transition-all"
              >
                <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-brand-champagne/40 to-brand-cream rounded-full flex items-center justify-center">
                  <span className="text-2xl">{cat.emoji}</span>
                </div>
                <h4 className="text-sm font-semibold text-brand-charcoal mb-1 group-hover:text-brand-brown transition-colors">
                  {cat.name}
                </h4>
                <p className="text-xs text-brand-muted">{cat.desc}</p>
                <p className="text-[10px] text-brand-champagne mt-2 font-medium group-hover:text-brand-muted transition-colors">
                  10 styles
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Why Saint Roman ──────────────────────────────────────────────── */}
      <section className="py-16 bg-brand-cream/40 border-y border-brand-champagne">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            {[
              {
                icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
                title: 'AI Fit Engine',
                desc: 'Personalised size recommendations by Camille',
              },
              {
                icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
                title: 'Free Delivery',
                desc: 'On all orders above ₹999 — pan India',
              },
              {
                icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
                title: 'Easy Returns',
                desc: 'Hassle-free 15-day return process',
              },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-white border border-brand-champagne flex items-center justify-center mb-4 shadow-sm">
                  <svg className="w-6 h-6 text-brand-brown" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                  </svg>
                </div>
                <h4 className="text-sm font-semibold text-brand-charcoal mb-1">{title}</h4>
                <p className="text-xs text-brand-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Footer ───────────────────────────────────────────────────────── */}
      <footer className="py-10 bg-white border-t border-brand-champagne">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xl font-display font-bold text-brand-brown tracking-widest">
              {BRAND.name.toUpperCase()}
            </p>
            <div className="flex gap-6 text-xs text-brand-muted">
              <a href="#" className="hover:text-brand-brown transition-colors">Privacy</a>
              <a href="#" className="hover:text-brand-brown transition-colors">Terms</a>
              <a href="#" className="hover:text-brand-brown transition-colors">Contact</a>
            </div>
            <p className="text-xs text-brand-muted">
              © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* ─── Camille AI Concierge ────────────────────────────────────────── */}
      <ChatPanel />

      {/* ─── Cart Drawer ─────────────────────────────────────────────────── */}
      <CartDrawer />

    </main>
  );
}
