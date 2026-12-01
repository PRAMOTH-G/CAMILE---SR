/**
 * DEVELOPMENT MOCK – Cart, Order, Return and Support Services
 * Clearly labelled simulated data. NEVER used in production.
 */
import type { Cart, AddToCartInput, Order, ReturnRequest, SupportTicket } from '@/types';
import { generateId } from '@/utils';

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

// ─── Cart Mocks ───────────────────────────────────────────────────────────────
let mockCartState: Cart = {
  id: 'cart_dev_001',
  items: [],
  subtotal: 0,
  total: 0,
  currency: 'INR',
  itemCount: 0,
};

export async function mockCart(_cartId?: string): Promise<Cart> {
  await delay(200);
  return { ...mockCartState };
}

export async function mockAddToCart(input: AddToCartInput): Promise<Cart> {
  await delay(400);
  const existing = mockCartState.items.find(i => i.variantId === input.variantId);
  if (existing) {
    existing.quantity += input.quantity;
  } else {
    mockCartState.items.push({
      id: generateId('item'),
      productId: input.productId,
      variantId: input.variantId,
      sku: `DEV-SKU-${input.variantId}`,
      name: '[DEV] Product',
      size: 'M',
      colour: 'Nude',
      price: 1149,
      quantity: input.quantity,
    });
  }
  const subtotal = mockCartState.items.reduce((s, i) => s + i.price * i.quantity, 0);
  mockCartState = { ...mockCartState, subtotal, total: subtotal, itemCount: mockCartState.items.length };
  return { ...mockCartState };
}

export async function mockRemoveFromCart(_cartId: string, itemId: string): Promise<Cart> {
  await delay(300);
  mockCartState.items = mockCartState.items.filter(i => i.id !== itemId);
  const subtotal = mockCartState.items.reduce((s, i) => s + i.price * i.quantity, 0);
  mockCartState = { ...mockCartState, subtotal, total: subtotal, itemCount: mockCartState.items.length };
  return { ...mockCartState };
}

// ─── Order Mocks ──────────────────────────────────────────────────────────────
const MOCK_ORDERS: Order[] = [
  {
    id: 'ord_001',
    orderNumber: 'SR2024110001',
    status: 'shipped',
    paymentStatus: 'paid',
    items: [
      { id: 'oi_001', productId: 'prod_001', variantId: 'var_002', name: '[DEV] Everyday Comfort Bra', size: '34B', colour: 'Nude', quantity: 1, price: 1149 },
    ],
    subtotal: 1149,
    total: 1149,
    currency: 'INR',
    placedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    shipment: {
      carrier: '[DEV] BlueDart',
      trackingNumber: 'BD1234567890',
      status: 'In Transit',
      estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    canCancel: false,
    canReturn: false,
  },
];

export async function mockGetOrder(orderId: string): Promise<Order | null> {
  await delay(600);
  return MOCK_ORDERS.find(o => o.id === orderId || o.orderNumber === orderId) ?? null;
}

export async function mockGetOrders(): Promise<Order[]> {
  await delay(600);
  return MOCK_ORDERS;
}

// ─── Return Mocks ─────────────────────────────────────────────────────────────
const mockReturns: ReturnRequest[] = [];

export async function mockSubmitReturn(request: Partial<ReturnRequest>): Promise<ReturnRequest> {
  await delay(800);
  const ret: ReturnRequest = {
    ...request,
    id: generateId('ret'),
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as ReturnRequest;
  mockReturns.push(ret);
  return ret;
}

export async function mockGetReturn(returnId: string): Promise<ReturnRequest | null> {
  await delay(400);
  return mockReturns.find(r => r.id === returnId) ?? null;
}

// ─── Support Mocks ────────────────────────────────────────────────────────────
const mockTickets: SupportTicket[] = [];

export async function mockCreateTicket(ticket: Partial<SupportTicket>): Promise<SupportTicket> {
  await delay(700);
  const created: SupportTicket = {
    ...ticket,
    id: generateId('tkt'),
    ticketNumber: `SR-${Date.now().toString().slice(-6)}`,
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    estimatedResponseTime: 'Within 24 hours',
  } as SupportTicket;
  mockTickets.push(created);
  return created;
}

export async function mockGetTicket(ticketId: string): Promise<SupportTicket | null> {
  await delay(400);
  return mockTickets.find(t => t.id === ticketId || t.ticketNumber === ticketId) ?? null;
}
