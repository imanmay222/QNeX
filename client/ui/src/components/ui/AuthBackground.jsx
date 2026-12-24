import React, { useEffect, useState } from 'react';
import { Check, Clock } from 'lucide-react';

/**
 * Signature multi-layered light-mode animated background for Login & Signup.
 * Pure CSS/SVG with subtle pointer parallax and full prefers-reduced-motion compliance.
 */
export function AuthBackground() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (event) => {
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      setOffset({ x: nx * 16, y: ny * 16 });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F8FAFC]"
      aria-hidden="true"
    >
      {/* Layer 1: Soft drifting pastel aurora mesh orbs */}
      <div
        className="qnex-orb-1 absolute -left-24 -top-24 h-[440px] w-[440px] rounded-full blur-[90px]"
        style={{ background: 'rgba(199, 210, 254, 0.50)' }}
      />
      <div
        className="qnex-orb-2 absolute -right-28 top-12 h-[480px] w-[480px] rounded-full blur-[100px]"
        style={{ background: 'rgba(186, 230, 253, 0.48)' }}
      />
      <div
        className="qnex-orb-3 absolute -bottom-32 left-1/4 h-[420px] w-[420px] rounded-full blur-[95px]"
        style={{ background: 'rgba(221, 214, 254, 0.46)' }}
      />
      <div
        className="qnex-orb-4 absolute bottom-10 right-1/4 h-[340px] w-[340px] rounded-full blur-[90px]"
        style={{ background: 'rgba(167, 243, 208, 0.36)' }}
      />

      {/* Layer 2: Masked architectural dot grid */}
      <div className="qnex-dot-grid-masked absolute inset-0" />

      {/* Layer 3: Subtle floating frosted UI motifs (desktop periphery only) */}
      <div
        className="hidden lg:block"
        style={{
          transform: `translate3d(${offset.x * -0.5}px, ${offset.y * -0.5}px, 0)`,
          transition: 'transform 260ms ease-out',
        }}
      >
        {/* Abstract A / B / C option pill */}
        <div className="qnex-float-a absolute left-[6%] top-[14%] flex items-center gap-2 rounded-2xl border border-white/75 bg-white/55 px-3.5 py-2.5 opacity-75 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] backdrop-blur-md">
          {['A', 'B', 'C'].map((k, idx) => (
            <span
              key={k}
              className={`flex h-6 w-6 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                idx === 1
                  ? 'bg-[#4F46E5] text-white shadow-xs'
                  : 'border border-[#E2E8F0] bg-white/80 text-[#64748B]'
              }`}
            >
              {k}
            </span>
          ))}
          <span className="ml-1 h-2 w-12 rounded-full bg-[#CBD5E1]/70" />
        </div>

        {/* Faint score ring micro-card */}
        <div className="qnex-float-b absolute bottom-[14%] left-[8%] flex items-center gap-3 rounded-2xl border border-white/75 bg-white/55 px-4 py-3 opacity-75 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] backdrop-blur-md">
          <svg width="36" height="36" viewBox="0 0 36 36" className="-rotate-90">
            <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="4" />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="#059669"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="88"
              strokeDashoffset="14"
            />
          </svg>
          <div className="space-y-1.5">
            <div className="h-2 w-14 rounded-full bg-[#0F172A]/15" />
            <div className="h-1.5 w-10 rounded-full bg-[#059669]/35" />
          </div>
        </div>
      </div>

      <div
        className="hidden lg:block"
        style={{
          transform: `translate3d(${offset.x * 0.65}px, ${offset.y * 0.65}px, 0)`,
          transition: 'transform 260ms ease-out',
        }}
      >
        {/* Subtle checkmark badge */}
        <div className="qnex-float-b absolute right-[7%] top-[16%] flex items-center gap-2 rounded-full border border-white/75 bg-white/55 px-3.5 py-2 opacity-70 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] backdrop-blur-md">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
          <span className="font-mono text-[11px] font-semibold text-[#334155]">QNX</span>
        </div>

        {/* Faint timer chip */}
        <div className="qnex-float-a absolute bottom-[15%] right-[6%] flex items-center gap-2 rounded-full border border-white/75 bg-white/55 px-3.5 py-2 opacity-70 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] backdrop-blur-md">
          <Clock className="h-3.5 w-3.5 text-[#4F46E5]" />
          <span className="font-mono text-[11px] font-semibold text-[#475569]">15:00</span>
        </div>
      </div>
    </div>
  );
}
