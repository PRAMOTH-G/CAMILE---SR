/**
 * Zod Validation Schemas – Camille AI Concierge
 * Runtime validation for API requests and responses.
 * Keeps the adapter layer type-safe even when backends change.
 */
import { z } from 'zod';

// ─── Shared primitives ────────────────────────────────────────────────────────

export const NonEmptyString = z.string().min(1, 'Required');
export const OptionalString = z.string().optional();
export const PositiveInt = z.number().int().positive();
export const NonNegativeNumber = z.number().min(0);

// ─── Product Schemas ──────────────────────────────────────────────────────────

export const ProductImageSchema = z.object({
  id: z.string(),
  url: z.string().url().or(z.string().startsWith('/')),
  alt: z.string(),
  isPrimary: z.boolean(),
});

export const ProductVariantSchema = z.object({
  id: z.string(),
  sku: z.string(),
  size: z.string(),
  colour: z.string(),
  stock: z.number().int().min(0),
  price: NonNegativeNumber,
  compareAtPrice: NonNegativeNumber.optional(),
});

export const ProductSchema = z.object({
  id: NonEmptyString,
  name: NonEmptyString,
  slug: NonEmptyString,
  sku: NonEmptyString,
  category: NonEmptyString,
  subcategory: OptionalString,
  description: z.string(),
  shortDescription: OptionalString,
  price: NonNegativeNumber,
  compareAtPrice: NonNegativeNumber.optional(),
  currency: z.string().default('INR'),
  images: z.array(ProductImageSchema),
  variants: z.array(ProductVariantSchema),
  attributes: z.record(z.string()),
  tags: z.array(z.string()),
  isInStock: z.boolean(),
  rating: z.number().min(0).max(5).optional(),
  reviewCount: PositiveInt.optional(),
  fitRelevance: OptionalString,
  recommendationReason: OptionalString,
  productUrl: OptionalString,
});

export const ProductSearchResultSchema = z.object({
  products: z.array(ProductSchema),
  total: z.number().int().min(0),
  page: PositiveInt,
  totalPages: PositiveInt,
});

// ─── Cart Schemas ─────────────────────────────────────────────────────────────

export const CartItemSchema = z.object({
  id: NonEmptyString,
  productId: NonEmptyString,
  variantId: NonEmptyString,
  sku: z.string(),
  name: NonEmptyString,
  image: OptionalString,
  size: z.string(),
  colour: z.string(),
  price: NonNegativeNumber,
  quantity: PositiveInt,
});

export const CartSchema = z.object({
  id: NonEmptyString,
  items: z.array(CartItemSchema),
  subtotal: NonNegativeNumber,
  discount: NonNegativeNumber.optional(),
  total: NonNegativeNumber,
  currency: z.string().default('INR'),
  itemCount: z.number().int().min(0),
});

export const AddToCartInputSchema = z.object({
  productId: NonEmptyString,
  variantId: NonEmptyString,
  quantity: PositiveInt,
});

// ─── Chat / AI Schemas ────────────────────────────────────────────────────────

export const ChatMessageRoleSchema = z.enum(['user', 'assistant', 'system']);

export const QuickReplySchema = z.object({
  id: z.string(),
  label: NonEmptyString,
  value: NonEmptyString,
});

export const ChatSendRequestSchema = z.object({
  session_id: z.string().optional(),
  message: z.string().min(1, 'Message cannot be empty').max(2000, 'Message too long'),
  customer_id: z.string().nullable().optional(),
  context: z.object({
    page: z.string().optional(),
    product_id: z.string().nullable().optional(),
    cart_items: z.array(z.any()).optional(),
  }).optional(),
});

export const AIActionSchema = z.object({
  type: z.enum([
    'product_search',
    'fit_engine_trigger',
    'order_lookup',
    'return_initiation',
    'support_ticket',
    'human_handoff',
  ]),
  payload: z.record(z.unknown()).optional(),
});

export const AIChatResponseSchema = z.object({
  session_id: NonEmptyString,
  message: NonEmptyString,
  intent: z.string().optional(),
  actions: z.array(AIActionSchema).optional(),
  products: z.array(ProductSchema).optional(),
  metadata: z.record(z.unknown()).optional(),
});

// ─── Fit Engine Schemas ───────────────────────────────────────────────────────

export const FitCalculateRequestSchema = z.object({
  band_size_cm: z.number().int().min(55).max(130),
  bust_size_cm: z.number().int().min(60).max(150),
  current_bra_size: z.string().optional(),
  fit_preference: z.enum(['snug', 'regular', 'relaxed']).optional(),
  use_case: z.string().optional(),
  concerns: z.array(z.string()).optional(),
});

export const FitDiagnosisSchema = z.object({
  band_fit: z.enum(['too_tight', 'correct', 'too_loose']),
  cup_fit: z.enum(['too_small', 'correct', 'too_large', 'slightly_small', 'slightly_large']),
  overall: z.string(),
});

export const FitCalculateResponseSchema = z.object({
  recommended_size: NonEmptyString,
  confidence: z.number().min(0).max(1).optional(),
  sister_sizes: z.array(z.string()).optional(),
  diagnosis: FitDiagnosisSchema.optional(),
  recommendations: z.array(z.string()).optional(),
  fit_score: z.number().min(0).max(100).optional(),
  products: z.array(ProductSchema).optional(),
});

// ─── Order Schemas ────────────────────────────────────────────────────────────

export const OrderStatusSchema = z.enum([
  'pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery',
  'delivered', 'cancelled', 'returned', 'refunded',
]);

export const OrderItemSchema = z.object({
  id: NonEmptyString,
  productId: NonEmptyString,
  name: NonEmptyString,
  image: OptionalString,
  size: z.string(),
  colour: z.string(),
  quantity: PositiveInt,
  price: NonNegativeNumber,
});

export const ShipmentSchema = z.object({
  carrier: z.string(),
  trackingNumber: z.string(),
  trackingUrl: z.string().url().optional(),
  estimatedDelivery: z.string().optional(),
});

export const OrderSchema = z.object({
  id: NonEmptyString,
  orderNumber: NonEmptyString,
  status: OrderStatusSchema,
  items: z.array(OrderItemSchema),
  subtotal: NonNegativeNumber,
  discount: NonNegativeNumber.optional(),
  total: NonNegativeNumber,
  currency: z.string().default('INR'),
  placedAt: z.string(),
  updatedAt: z.string().optional(),
  estimatedDelivery: z.string().optional(),
  deliveredAt: z.string().optional(),
  shipment: ShipmentSchema.optional(),
  shippingAddress: z.object({
    name: z.string(),
    line1: z.string(),
    line2: z.string().optional(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
    phone: z.string().optional(),
  }).optional(),
});

// ─── Return Schemas ───────────────────────────────────────────────────────────

export const ReturnReasonSchema = z.enum([
  'wrong_size', 'wrong_item', 'damaged', 'quality_issue',
  'not_as_described', 'changed_mind', 'other',
]);

export const ReturnStatusSchema = z.enum([
  'pending', 'approved', 'rejected', 'pickup_scheduled',
  'picked_up', 'received', 'refunded',
]);

export const ReturnRequestInputSchema = z.object({
  orderId: NonEmptyString,
  items: z.array(z.object({
    orderItemId: NonEmptyString,
    reason: ReturnReasonSchema,
    quantity: PositiveInt,
    notes: z.string().optional(),
  })).min(1, 'Select at least one item to return'),
  attachments: z.array(z.string()).optional(),
});

// ─── Support Ticket Schemas ───────────────────────────────────────────────────

export const SupportCategorySchema = z.enum([
  'order_issue', 'damaged_product', 'incorrect_item', 'delivery_query',
  'refund_status', 'account_issue', 'fit_advice', 'product_inquiry', 'other',
]);

export const SupportTicketInputSchema = z.object({
  category: SupportCategorySchema,
  subject: z.string().min(5, 'Subject too short').max(200, 'Subject too long'),
  description: z.string().min(10, 'Please provide more detail').max(2000, 'Description too long'),
  orderId: z.string().optional(),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
});

// ─── Chat Input Validation (client-side) ──────────────────────────────────────

export const ChatInputSchema = z.object({
  message: z
    .string()
    .min(1, 'Please type a message')
    .max(500, 'Message too long (max 500 characters)')
    .refine(s => s.trim().length > 0, 'Message cannot be only spaces'),
});

// ─── Measurement Input Validation ─────────────────────────────────────────────

export const MeasurementInputSchema = z.object({
  band_size_cm: z
    .number({ invalid_type_error: 'Enter a number' })
    .int('Must be a whole number')
    .min(55, 'Band size seems too small')
    .max(130, 'Band size seems too large'),
  bust_size_cm: z
    .number({ invalid_type_error: 'Enter a number' })
    .int('Must be a whole number')
    .min(60, 'Bust size seems too small')
    .max(150, 'Bust size seems too large'),
  current_bra_size: z.string().optional(),
});

// ─── Helper: safe parse with friendly error ───────────────────────────────────

export function safeParse<T extends z.ZodTypeAny>(
  schema: T,
  data: unknown,
): { success: true; data: z.infer<T> } | { success: false; errors: string[] } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const errors = result.error.errors.map(e => e.message);
  return { success: false, errors };
}

// ─── Type exports ─────────────────────────────────────────────────────────────
export type ChatSendRequest = z.infer<typeof ChatSendRequestSchema>;
export type AIChatResponse = z.infer<typeof AIChatResponseSchema>;
export type FitCalculateRequest = z.infer<typeof FitCalculateRequestSchema>;
export type FitCalculateResponse = z.infer<typeof FitCalculateResponseSchema>;
export type AddToCartInput = z.infer<typeof AddToCartInputSchema>;
export type SupportTicketInput = z.infer<typeof SupportTicketInputSchema>;
export type ReturnRequestInput = z.infer<typeof ReturnRequestInputSchema>;
