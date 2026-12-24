import React from 'react';

export function EmptyState({
  title,
  description,
  action = null,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC]/80 px-6 py-12 text-center ${className}`.trim()}
    >
      {/* Minimalist inline editorial SVG artwork */}
      <svg
        width="88"
        height="72"
        viewBox="0 0 88 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mb-4 text-[#4F46E5]"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="14"
          width="52"
          height="46"
          rx="10"
          fill="#EEF2FF"
          stroke="#C7D2FE"
          strokeWidth="1.5"
        />
        <rect
          x="24"
          y="8"
          width="54"
          height="48"
          rx="10"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />
        <rect x="34" y="21" width="22" height="4" rx="2" fill="#4F46E5" fillOpacity="0.22" />
        <rect x="34" y="31" width="34" height="3.5" rx="1.75" fill="#E2E8F0" />
        <rect x="34" y="39" width="28" height="3.5" rx="1.75" fill="#E2E8F0" />
        <circle cx="66" cy="23" r="4" fill="#0EA5E9" fillOpacity="0.25" />
        <circle cx="66" cy="23" r="1.75" fill="#0EA5E9" />
      </svg>

      {title && <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>}
      {description && (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#64748B]">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
