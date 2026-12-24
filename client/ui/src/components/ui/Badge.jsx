import React from 'react';

const TONE_CLASSES = {
  default: 'border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]',
  primary: 'border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5]',
  sky: 'border-[#BAE6FD] bg-[#F0F9FF] text-[#0284C7]',
  success: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]',
  warning: 'border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]',
  danger: 'border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48]',
  mono: 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] font-mono tracking-wide',
};

export function Badge({ tone = 'default', className = '', children, ...rest }) {
  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.default;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5 whitespace-nowrap ${toneClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </span>
  );
}
