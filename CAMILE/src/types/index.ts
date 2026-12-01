// ─── Core Domain Types ────────────────────────────────────────────────────────

// Product
export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  size: string;
  colour: string;
  stock: number;
  price: number;
  compareAtPrice?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  category: string;
  subcategory?: string;
  description: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  currency: string;
  images: ProductImage[];
  variants: ProductVariant[];
  attributes: Record<string, string>;
  tags: string[];
  isInStock: boolean;
  rating?: number;
  reviewCount?: number;
  fitRelevance?: string;
  recommendationReason?: string;
  productUrl?: string;
}

export interface ProductSearchParams {
  query?: string;
  category?: string;
  size?: string;
  colour?: string;
  minPrice?: number;
  maxPrice?: number;
  fabric?: string;
  attributes?: Record<string, string>;
  inStockOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface ProductSearchResult {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

// Cart
export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  sku: string;
  name: string;
  image?: string;
  size: string;
  colour: string;
  price: number;
  quantity: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount?: number;
  total: number;
  currency: string;
  itemCount: number;
}

export interface AddToCartInput {
  productId: string;
  variantId: string;
  quantity: number;
}

// AI Chat
export type MessageRole = 'user' | 'assistant' | 'system';

export type MessageType =
  | 'text'
  | 'product_recommendation'
  | 'product_comparison'
  | 'fit_result'
  | 'order_status'
  | 'return_status'
  | 'support_ticket'
  | 'quick_reply'
  | 'error'
  | 'loading';

export interface QuickReply {
  id: string;
  label: string;
  value: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  type: MessageType;
  content: string;
  timestamp: Date;
  products?: Product[];
  fitResult?: FitResult;
  orderStatus?: Order;
  returnStatus?: ReturnRequest;
  supportTicket?: SupportTicket;
  quickReplies?: QuickReply[];
  isStreaming?: boolean;
  metadata?: Record<string, unknown>;
}

export type AIIntent =
  | 'greeting'
  | 'product_recommendation'
  | 'product_search'
  | 'product_comparison'
  | 'fit_quiz'
  | 'fit_diagnosis'
  | 'order_track'
  | 'returns_start'
  | 'refund_status'
  | 'damaged_product'
  | 'support_human'
  | 'delivery_info'
  | 'cancel_order'
  | 'general_query'
  | 'unknown';

export interface AIAction {
  type: string;
  payload?: Record<string, unknown>;
}

export interface AIChatRequest {
  session_id: string;
  message: string;
  customer_id?: string | null;
  context?: {
    page?: string;
    product_id?: string | null;
    cart_items?: CartItem[];
  };
}

export interface AIChatResponse {
  session_id: string;
  message: string;
  intent?: AIIntent;
  actions?: AIAction[];
  products?: Product[];
  metadata?: Record<string, unknown>;
}

// Fit Engine
export type MeasurementUnit = 'cm' | 'inches';

export interface FitMeasurements {
  underbust: number;
  overbust: number;
  unit: MeasurementUnit;
}

export interface FitRequest {
  measurements: FitMeasurements;
  currentSize?: string;
  currentBrand?: string;
  fittingComplaints?: string[];
  preferredStyle?: string;
  paddingPreference?: string;
  wirePreference?: 'wired' | 'wireless' | 'no_preference';
  usage?: string;
}

export interface SisterSize {
  size: string;
  bandSize: string;
  cupSize: string;
  note?: string;
}

export interface FitResult {
  recommendedSize: string;
  bandSize: string;
  cupSize: string;
  alternativeSizes?: SisterSize[];
  fitDiagnosis?: string;
  bandGuidance?: string;
  cupGuidance?: string;
  fittingComplaintAnalysis?: string;
  recommendedProducts?: Product[];
  explanation?: string;
  confidence?: 'high' | 'medium' | 'low';
  additionalGuidance?: string;
}

// Orders
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_initiated'
  | 'returned'
  | 'refund_processing'
  | 'refunded';

export type PaymentStatus = 'pending' | 'paid' | 'refund_processing' | 'refunded' | 'failed';

export interface OrderItem {
  id: string;
  productId: string;
  variantId: string;
  name: string;
  image?: string;
  size: string;
  colour: string;
  quantity: number;
  price: number;
}

export interface ShipmentInfo {
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
  status?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
  items: OrderItem[];
  subtotal: number;
  discount?: number;
  total: number;
  currency: string;
  placedAt: string;
  updatedAt: string;
  shipment?: ShipmentInfo;
  canCancel?: boolean;
  canReturn?: boolean;
  estimatedDelivery?: string;
  deliveryAddress?: {
    name: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
}

// Returns & Exchanges
export type ReturnReason =
  | 'wrong_size'
  | 'damaged_product'
  | 'wrong_product_received'
  | 'quality_issue'
  | 'not_as_described'
  | 'other';

export type ReturnType = 'return' | 'exchange';

export type ReturnStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'pickup_scheduled'
  | 'picked_up'
  | 'received'
  | 'refund_processing'
  | 'refunded'
  | 'exchange_processing'
  | 'exchange_shipped';

export interface ReturnRequest {
  id?: string;
  orderId: string;
  orderItemId: string;
  type: ReturnType;
  reason: ReturnReason;
  description?: string;
  attachmentUrls?: string[];
  status?: ReturnStatus;
  eligibility?: {
    isEligible: boolean;
    reason?: string;
    policyNote?: string;
  };
  refundAmount?: number;
  exchangeSize?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Support Tickets
export type SupportCategory =
  | 'order_issue'
  | 'delivery_issue'
  | 'product_issue'
  | 'fit_issue'
  | 'return_issue'
  | 'refund_issue'
  | 'payment_issue'
  | 'other';

export type SupportStatus = 'open' | 'in_progress' | 'waiting' | 'resolved' | 'closed';

export interface SupportTicket {
  id?: string;
  ticketNumber?: string;
  category: SupportCategory;
  orderId?: string;
  productId?: string;
  subject: string;
  description: string;
  attachmentUrls?: string[];
  status?: SupportStatus;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  createdAt?: string;
  updatedAt?: string;
  estimatedResponseTime?: string;
}

// Voice
export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

export interface VoiceSettings {
  enabled: boolean;
  autoSpeak: boolean;
  voiceName?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

// Session & Auth
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  isGuest: boolean;
}

export interface Session {
  id: string;
  customerId?: string;
  customer?: Customer;
  isAuthenticated: boolean;
  createdAt: Date;
  expiresAt?: Date;
}

// API Utilities
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  statusCode?: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
  success: boolean;
}

// UI State
export type ChatPanelState = 'closed' | 'open' | 'expanded' | 'fullscreen';

export type WorkflowStep =
  | 'fit_intro'
  | 'fit_guidance'
  | 'fit_measurements'
  | 'fit_preferences'
  | 'fit_review'
  | 'fit_result'
  | 'order_lookup'
  | 'order_verify'
  | 'order_result'
  | 'return_order_select'
  | 'return_item_select'
  | 'return_type'
  | 'return_reason'
  | 'return_details'
  | 'return_confirm'
  | 'return_result'
  | 'support_category'
  | 'support_details'
  | 'support_confirm'
  | 'support_result';
