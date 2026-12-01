'use client';
import React from 'react';
import { cn } from '@/utils';
import { useUIStore } from '@/store/uiStore';

// ─── Button ───────────────────────────────────────────────────────────────────
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand-primary text-white hover:bg-brown-800 active:bg-brown-900',
  secondary: 'bg-ivory-100 text-brown-800 hover:bg-ivory-200 active:bg-ivory-300',
  ghost: 'bg-transparent text-brown-700 hover:bg-ivory-100 active:bg-ivory-200',
  outline: 'border border-brown-300 text-brown-700 hover:bg-ivory-50 active:bg-ivory-100',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
};

const sizeClasses: Record<ButtonSize, string> = {
  xs: 'text-xs px-2.5 py-1 rounded-md gap-1',
  sm: 'text-sm px-3 py-1.5 rounded-lg gap-1.5',
  md: 'text-sm px-4 py-2 rounded-lg gap-2',
  lg: 'text-base px-5 py-2.5 rounded-xl gap-2',
};

export function Button({ variant = 'primary', size = 'md', isLoading, icon, children, className, disabled, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-primary',
        'disabled:opacity-50 disabled:pointer-events-none',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <Spinner size="sm" /> : icon}
      {children}
    </button>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1">
        {label && <label htmlFor={inputId} className="text-sm font-medium text-brown-700">{label}</label>}
        <input
          ref={ref} id={inputId}
          className={cn(
            'w-full px-3.5 py-2.5 rounded-lg border bg-white text-brown-900 placeholder:text-charcoal-400 text-sm',
            'focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary transition-colors duration-150',
            error ? 'border-red-400' : 'border-brown-200 hover:border-brown-300',
            className,
          )}
          aria-invalid={!!error}
          {...props}
        />
        {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
        {hint && !error && <p className="text-xs text-charcoal-400">{hint}</p>}
      </div>
    );
  },
);
Input.displayName = 'Input';

// ─── TextArea ─────────────────────────────────────────────────────────────────
interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1">
        {label && <label htmlFor={inputId} className="text-sm font-medium text-brown-700">{label}</label>}
        <textarea
          ref={ref} id={inputId}
          className={cn(
            'w-full px-3.5 py-2.5 rounded-lg border bg-white text-brown-900 resize-none placeholder:text-charcoal-400 text-sm',
            'focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary',
            error ? 'border-red-400' : 'border-brown-200 hover:border-brown-300',
            className,
          )}
          aria-invalid={!!error}
          {...props}
        />
        {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
      </div>
    );
  },
);
TextArea.displayName = 'TextArea';

// ─── Badge ────────────────────────────────────────────────────────────────────
type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info';
const badgeColors: Record<BadgeVariant, string> = {
  default: 'bg-ivory-200 text-brown-700',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-amber-100 text-amber-800',
  error: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
};

export function Badge({ children, variant = 'default', className }: { children: React.ReactNode; variant?: BadgeVariant; className?: string }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', badgeColors[variant], className)}>
      {children}
    </span>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
const spinnerSizes: Record<string, string> = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };

export function Spinner({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <svg className={cn('animate-spin text-current', spinnerSizes[size], className)} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" role="status" aria-label="Loading">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
const avatarSizes: Record<string, string> = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base' };

export function Avatar({ src, alt, fallback = 'C', size = 'md', className }: { src?: string; alt?: string; fallback?: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  if (src) return <img src={src} alt={alt ?? 'Avatar'} className={cn('rounded-full object-cover', avatarSizes[size], className)} />;
  return <div className={cn('rounded-full flex items-center justify-center bg-brand-primary text-white font-medium', avatarSizes[size], className)} aria-label={alt ?? 'Avatar'}>{fallback}</div>;
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action, className }: { icon?: React.ReactNode; title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-12 px-6 text-center', className)}>
      {icon && <div className="text-charcoal-300 mb-4">{icon}</div>}
      <h3 className="text-base font-medium text-brown-800 mb-1">{title}</h3>
      {description && <p className="text-sm text-charcoal-400 mb-4 max-w-sm">{description}</p>}
      {action}
    </div>
  );
}

// ─── DevModeBanner ────────────────────────────────────────────────────────────
export function DevModeBanner() {
  return (
    <div className="bg-amber-50 border-b border-amber-200 px-3 py-1.5 text-center">
      <span className="text-xs font-medium text-amber-800">⚠ Development Mode — All data is simulated</span>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, className }: { open: boolean; onClose: () => void; title?: string; children: React.ReactNode; className?: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={cn('bg-white rounded-2xl shadow-brand-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-auto animate-scale-in', className)} onClick={(e) => e.stopPropagation()}>
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-ivory-200">
            <h2 className="text-lg font-display font-semibold text-brown-900">{title}</h2>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-ivory-100 text-charcoal-400" aria-label="Close">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, className, id, ...props }, ref) => {
    const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1">
        {label && <label htmlFor={selectId} className="text-sm font-medium text-brown-700">{label}</label>}
        <select ref={ref} id={selectId} className={cn('w-full px-3.5 py-2.5 rounded-lg border bg-white text-brown-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary', error ? 'border-red-400' : 'border-brown-200', className)} aria-invalid={!!error} {...props}>
          <option value="">Select...</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
      </div>
    );
  },
);
Select.displayName = 'Select';

// ─── ProgressBar ──────────────────────────────────────────────────────────────
export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('w-full bg-ivory-200 rounded-full h-1.5 overflow-hidden', className)}>
      <div className="h-full bg-brand-primary rounded-full transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} />
    </div>
  );
}

// ─── ToastContainer ───────────────────────────────────────────────────────────
export function ToastContainer() {
  const toasts = useUIStore((s) => s.toasts);
  const removeToast = useUIStore((s) => s.removeToast);
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className={cn('px-4 py-3 rounded-xl shadow-brand text-sm animate-slide-up pointer-events-auto', t.type === 'success' && 'bg-green-50 text-green-800 border border-green-200', t.type === 'error' && 'bg-red-50 text-red-800 border border-red-200', t.type === 'info' && 'bg-ivory-50 text-brown-800 border border-ivory-200')}>
          <div className="flex items-center justify-between gap-3">
            <span>{t.message}</span>
            <button onClick={() => removeToast(t.id)} className="shrink-0 opacity-60 hover:opacity-100" aria-label="Dismiss">×</button>
          </div>
        </div>
      ))}
    </div>
  );
}
