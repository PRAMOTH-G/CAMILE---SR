/**
 * Unit Tests – Mock Services (Dev mode contract)
 */
import { describe, it, expect } from 'vitest';
import { mockAIResponse } from '@/services/mocks/mockAiService';
import { mockFitCalculate } from '@/services/mocks/mockFitService';
import { mockProductSearch, mockProductById } from '@/services/mocks/mockProductService';
import { mockCart, mockAddToCart, mockGetOrder } from '@/services/mocks/mockCartService';

describe('mockAIResponse', () => {
  it('returns a session_id and message', async () => {
    const res = await mockAIResponse({
      session_id: 'test_session',
      message: 'Hello',
    });
    expect(res.session_id).toBe('test_session');
    expect(typeof res.message).toBe('string');
  });

  it('detects fit intent', async () => {
    const res = await mockAIResponse({
      session_id: 's1',
      message: 'I want to find my bra size',
    });
    expect(res.intent).toBe('fit_quiz');
  });

  it('detects order intent', async () => {
    const res = await mockAIResponse({ session_id: 's1', message: 'track my order' });
    expect(res.intent).toBe('order_track');
  });
});

describe('mockFitCalculate', () => {
  it('returns a recommended size', async () => {
    const res = await mockFitCalculate({
      measurements: { underbust: 76, overbust: 86, unit: 'cm' },
    });
    expect(typeof res.recommendedSize).toBe('string');
    expect(res.recommendedSize.length).toBeGreaterThan(0);
  });

  it('returns alternative sizes', async () => {
    const res = await mockFitCalculate({
      measurements: { underbust: 76, overbust: 86, unit: 'cm' },
    });
    expect(Array.isArray(res.alternativeSizes)).toBe(true);
  });
});

describe('mockProductSearch', () => {
  it('returns products array', async () => {
    const res = await mockProductSearch({});
    expect(Array.isArray(res.products)).toBe(true);
    expect(res.products.length).toBeGreaterThan(0);
  });

  it('filters by query', async () => {
    const res = await mockProductSearch({ query: 'sport' });
    expect(res.products.some(p => p.name.toLowerCase().includes('sport'))).toBe(true);
  });

  it('filters in-stock only', async () => {
    const res = await mockProductSearch({ inStockOnly: true });
    expect(res.products.every(p => p.isInStock)).toBe(true);
  });
});

describe('mockCart', () => {
  it('returns a cart object', async () => {
    const cart = await mockCart();
    expect(cart).toHaveProperty('id');
    expect(cart).toHaveProperty('items');
    expect(cart).toHaveProperty('total');
  });
});

describe('mockAddToCart', () => {
  it('adds item to cart and updates total', async () => {
    const cart = await mockAddToCart({ productId: 'prod_001', variantId: 'var_001', quantity: 1 });
    expect(cart.itemCount).toBeGreaterThanOrEqual(1);
  });
});

describe('mockGetOrder', () => {
  it('returns order by number', async () => {
    const order = await mockGetOrder('SR2024110001');
    expect(order).not.toBeNull();
    expect(order?.orderNumber).toBe('SR2024110001');
  });

  it('returns null for missing order', async () => {
    const order = await mockGetOrder('NONEXISTENT');
    expect(order).toBeNull();
  });
});
