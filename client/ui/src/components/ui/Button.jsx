import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary: 'qnex-btn-primary',
  secondary: 'qnex-btn-secondary',
  ghost:
    'inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-50 disabled:cursor-not-allowed',
  success:
    'inline-flex items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(5,150,105,0.25),0_6px_16px_-6px_rgba(5,150,105,0.4)] transition-all hover:bg-[#047857] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed',
  danger:
    'inline-flex items-center justify-center gap-2 rounded-xl bg-[#E11D48] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(225,29,72,0.25),0_6px_16px_-6px_rgba(225,29,72,0.38)] transition-all hover:bg-[#BE123C] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed',
  'danger-outline':
    'inline-flex items-center justify-center gap-2 rounded-xl border border-[#FECDD3] bg-white px-4 py-2.5 text-sm font-semibold text-[#E11D48] transition-all hover:bg-[#FFF1F2] hover:border-[#FDA4AF] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed',
};

const SIZE_CLASSES = {
  sm: '!px-3 !py-1.5 !text-xs !rounded-lg',
  md: '',
  lg: '!px-5 !py-3 !text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || '';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${variantClass} ${sizeClass} ${className}`.trim()}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
