import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon: Icon,
  iconTone = 'primary',
  maxWidth = 'max-w-md',
  children,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toneMap = {
    primary: 'bg-[#EEF2FF] text-[#4F46E5] border-[#E0E7FF]',
    success: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    warning: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
    danger: 'bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3]',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-[3px] transition-opacity"
        onClick={() => onClose?.()}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'qnex-modal-title' : undefined}
        className={`qnex-modal-enter relative z-10 w-full ${maxWidth} rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.28)]`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {Icon && (
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  toneMap[iconTone] || toneMap.primary
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <div>
              {title && (
                <h3
                  id="qnex-modal-title"
                  className="text-base font-bold text-[#0F172A]"
                >
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
