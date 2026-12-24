import React, { useEffect, useState } from 'react';

export function ScoreRing({
  value = 0,
  size = 96,
  strokeWidth = 8,
  label,
  sublabel,
  className = '',
}) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAnimatedValue(safeValue);
      return;
    }
    const frame = requestAnimationFrame(() => setAnimatedValue(safeValue));
    return () => cancelAnimationFrame(frame);
  }, [safeValue]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedValue / 100) * circumference;

  const strokeColor =
    safeValue >= 75 ? '#059669' : safeValue >= 45 ? '#4F46E5' : '#E11D48';

  const trackColor = '#E2E8F0';
  const displayLabel = label !== undefined ? label : `${Math.round(safeValue)}%`;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`.trim()}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Score ${displayLabel}`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className="font-mono font-bold leading-none text-[#0F172A]"
          style={{ fontSize: Math.max(12, Math.round(size * 0.21)) }}
        >
          {displayLabel}
        </span>
        {sublabel && (
          <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
