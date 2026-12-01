// ─── API Configuration ────────────────────────────────────────────────────────
export const API_CONFIG = {
  ai: {
    baseUrl: process.env.NEXT_PUBLIC_AI_API_URL ?? 'http://localhost:8001',
    version: process.env.NEXT_PUBLIC_AI_API_VERSION ?? 'v1',
    timeout: 30_000,
  },
  fit: {
    baseUrl: process.env.NEXT_PUBLIC_FIT_API_URL ?? 'http://localhost:8002',
    version: process.env.NEXT_PUBLIC_FIT_API_VERSION ?? 'v1',
    timeout: 15_000,
  },
  commerce: {
    baseUrl: process.env.NEXT_PUBLIC_COMMERCE_API_URL ?? 'http://localhost:8003',
    version: process.env.NEXT_PUBLIC_COMMERCE_API_VERSION ?? 'v1',
    timeout: 10_000,
  },
  orders: {
    baseUrl: process.env.NEXT_PUBLIC_ORDER_API_URL ?? 'http://localhost:8003',
    timeout: 10_000,
  },
  returns: {
    baseUrl: process.env.NEXT_PUBLIC_RETURN_API_URL ?? 'http://localhost:8003',
    timeout: 15_000,
  },
  support: {
    baseUrl: process.env.NEXT_PUBLIC_SUPPORT_API_URL ?? 'http://localhost:8003',
    timeout: 10_000,
  },
  upload: {
    baseUrl: process.env.NEXT_PUBLIC_UPLOAD_API_URL ?? 'http://localhost:8003',
    maxSizeMb: Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB ?? '5'),
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic'],
    timeout: 60_000,
  },
} as const;

// ─── Feature Flags ────────────────────────────────────────────────────────────
export const FEATURES = {
  devMockMode: process.env.NEXT_PUBLIC_DEV_MOCK_MODE === 'true',
  voice: process.env.NEXT_PUBLIC_ENABLE_VOICE !== 'false',
  productComparison: process.env.NEXT_PUBLIC_ENABLE_PRODUCT_COMPARISON !== 'false',
  returns: process.env.NEXT_PUBLIC_ENABLE_RETURNS !== 'false',
  orderTracking: process.env.NEXT_PUBLIC_ENABLE_ORDER_TRACKING !== 'false',
} as const;

// ─── Brand Configuration ──────────────────────────────────────────────────────
export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? 'Saint Roman',
  assistantName: process.env.NEXT_PUBLIC_APP_NAME ?? 'Camille',
  currency: process.env.NEXT_PUBLIC_CURRENCY ?? 'INR',
  currencySymbol: process.env.NEXT_PUBLIC_CURRENCY_SYMBOL ?? '₹',
  locale: process.env.NEXT_PUBLIC_LOCALE ?? 'en-IN',
} as const;

// ─── Chat Configuration ───────────────────────────────────────────────────────
export const CHAT_CONFIG = {
  maxMessageLength: 2000,
  maxCompareProducts: 3,
  maxUploadFiles: 5,
  conversationPersistKey: 'sr_camille_session',
  welcomeMessage: `Hello! I'm Camille, your personal ${BRAND.name} shopping assistant. I can help you find the right products, discover your perfect fit, track orders or assist with returns and exchanges.`,
  quickActions: [
    { id: 'fit', label: 'Find My Bra Size', icon: 'ruler', intent: 'fit_quiz' },
    { id: 'comfort', label: 'Everyday Comfort', icon: 'heart', intent: 'product_comfort' },
    { id: 'explore', label: 'Explore Products', icon: 'grid', intent: 'product_explore' },
    { id: 'track', label: 'Track My Order', icon: 'package', intent: 'order_track' },
    { id: 'returns', label: 'Returns & Exchanges', icon: 'refresh-ccw', intent: 'returns_start' },
    { id: 'support', label: 'Talk to Support', icon: 'headphones', intent: 'support_human' },
  ],
} as const;
