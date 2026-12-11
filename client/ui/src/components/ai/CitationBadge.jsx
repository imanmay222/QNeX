import React, { useState } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';

/**
 * Reusable inline source citation pill with hover/focus popover previewing the cited snippet.
 * Ready to bind directly to RAG chunk metadata when streaming endpoints are connected.
 */
export function CitationBadge({
  source = 'Lecture Notes',
  page = 1,
  snippet = 'Key concept referenced from your indexed course material to ground this explanation.',
  score,
}) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={() => setOpen(false)}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-1 text-[11px] font-semibold text-[#4338CA] transition-all duration-150 hover:border-[#A5B4FC] hover:bg-[#E0E7FF] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/30"
        aria-label={`Citation from ${source}, page ${page}`}
      >
        <BookOpen className="h-3 w-3 text-[#6366F1]" />
        <span>
          {source} • p. {page}
        </span>
      </button>

      {open && (
        <div
          role="tooltip"
          className="absolute bottom-full left-0 z-50 mb-2 w-64 rounded-xl border border-[#E2E8F0] bg-white p-3 text-left shadow-[0_10px_25px_-5px_rgba(15,23,42,0.12)]"
        >
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#6366F1]">
              <Sparkles className="h-3 w-3" />
              Cited Context
            </span>
            {score !== undefined && (
              <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                {Math.round(score * 100)}% match
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-[#475569]">{snippet}</p>
          <p className="mt-1.5 text-[11px] font-medium text-[#94A3B8]">
            {source} — Page {page}
          </p>
        </div>
      )}
    </span>
  );
}
