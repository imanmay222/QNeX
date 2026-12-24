import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    container: 'border-[#A7F3D0] bg-white text-[#0F172A]',
    iconWrap: 'bg-[#ECFDF5] text-[#059669]',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-[#FECDD3] bg-white text-[#0F172A]',
    iconWrap: 'bg-[#FFF1F2] text-[#E11D48]',
    Icon: XCircle,
  },
  warning: {
    container: 'border-[#FDE68A] bg-white text-[#0F172A]',
    iconWrap: 'bg-[#FFFBEB] text-[#D97706]',
    Icon: AlertTriangle,
  },
  info: {
    container: 'border-[#C7D2FE] bg-white text-[#0F172A]',
    iconWrap: 'bg-[#EEF2FF] text-[#4F46E5]',
    Icon: Info,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((curr) => curr.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message, variant = 'info', duration = 4500) => {
      if (!message) return;
      const normalized =
        variant === 'success' || variant === 'error' || variant === 'warning' || variant === 'info'
          ? variant
          : 'info';
      const id = idCounter.current++;
      setToasts((curr) => [...curr.slice(-3), { id, message, variant: normalized }]);
      if (duration > 0) {
        window.setTimeout(() => {
          setToasts((curr) => curr.filter((item) => item.id !== id));
        }, duration);
      }
      return id;
    },
    []
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-4 top-4 z-[70] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:right-5 sm:top-5"
      >
        {toasts.map((item) => {
          const style = TOAST_STYLES[item.variant] || TOAST_STYLES.info;
          const Icon = style.Icon;
          return (
            <div
              key={item.id}
              role="status"
              className={`qnex-toast-enter pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.18)] ${style.container}`}
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${style.iconWrap}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="min-w-0 flex-1 pt-0.5 text-xs font-medium leading-relaxed text-[#1E293B]">
                {item.message}
              </p>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-[#94A3B8] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toast: () => {},
      dismiss: () => {},
    };
  }
  return ctx;
}
