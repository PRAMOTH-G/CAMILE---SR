import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { BRAND } from '@/config';

// ─── Class Utility ────────────────────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Currency Formatting ──────────────────────────────────────────────────────
export function formatCurrency(amount: number, currency: string = BRAND.currency): string {
  return new Intl.NumberFormat(BRAND.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// ─── Date Formatting ─────────────────────────────────────────────────────────
export function formatDate(dateStr: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  return new Intl.DateTimeFormat(BRAND.locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
}

export function formatRelativeTime(dateStr: string | Date): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(date);
}

// ─── ID Generation ────────────────────────────────────────────────────────────
export function generateId(prefix?: string): string {
  const id = Math.random().toString(36).slice(2, 11);
  return prefix ? `${prefix}_${id}` : id;
}

// ─── String Utilities ─────────────────────────────────────────────────────────
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 3)}...`;
}

export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function titleCase(str: string): string {
  return str
    .split(/[\s_-]+/)
    .map(capitalize)
    .join(' ');
}

// ─── Validation Utilities ─────────────────────────────────────────────────────
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ''));
}

export function isValidPincode(pin: string): boolean {
  return /^\d{6}$/.test(pin.trim());
}

export function isValidMeasurement(value: number, unit: 'cm' | 'inches'): boolean {
  if (isNaN(value) || value <= 0) return false;
  if (unit === 'cm') return value >= 50 && value <= 180;
  if (unit === 'inches') return value >= 20 && value <= 70;
  return false;
}

// ─── File Utilities ───────────────────────────────────────────────────────────
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

export function validateUploadFile(file: File, maxSizeMb: number = 5): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only JPEG, PNG, WebP and HEIC images are accepted.' };
  }
  if (file.size > maxSizeMb * 1024 * 1024) {
    return { valid: false, error: `File size must be under ${maxSizeMb} MB.` };
  }
  return { valid: true };
}

// ─── Measurement Conversion ───────────────────────────────────────────────────
export function cmToInches(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function inchesToCm(inches: number): number {
  return Math.round(inches * 2.54 * 10) / 10;
}

// ─── Debounce ────────────────────────────────────────────────────────────────
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number,
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ─── Sanitize (prevent XSS) ───────────────────────────────────────────────────
export function sanitizeText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// ─── Order Status Labels ──────────────────────────────────────────────────────
import type { OrderStatus, ReturnStatus, SupportStatus } from '@/types';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Order Received',
  confirmed: 'Order Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  return_initiated: 'Return Initiated',
  returned: 'Returned',
  refund_processing: 'Refund Processing',
  refunded: 'Refunded',
};

export const RETURN_STATUS_LABELS: Record<ReturnStatus, string> = {
  pending: 'Request Submitted',
  approved: 'Approved',
  rejected: 'Not Approved',
  pickup_scheduled: 'Pickup Scheduled',
  picked_up: 'Picked Up',
  received: 'Received by Warehouse',
  refund_processing: 'Refund Processing',
  refunded: 'Refunded',
  exchange_processing: 'Exchange Processing',
  exchange_shipped: 'Exchange Shipped',
};

export const SUPPORT_STATUS_LABELS: Record<SupportStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  waiting: 'Awaiting Your Reply',
  resolved: 'Resolved',
  closed: 'Closed',
};

// ─── Storage Utilities (session-safe, no sensitive data) ─────────────────────
export const sessionStorage = {
  get: (key: string): string | null => {
    if (typeof window === 'undefined') return null;
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (key: string, value: string): void => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(key, value);
    } catch {
      // Ignore quota errors
    }
  },
  remove: (key: string): void => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore
    }
  },
};
