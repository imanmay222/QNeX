import React from 'react';
import { Bot } from 'lucide-react';

/**
 * Modular footer slot mounted at the bottom of each review card in TestReview.jsx.
 * Provides a clean "Ask AI" action that opens the ReviewChatbot focused on that question.
 */
export function ReviewCardFooter({ question, onAskAI }) {
  if (!onAskAI) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] bg-[#F8FAFC]/80 px-6 py-3">
      <span className="text-xs text-[#64748B]">
        Need help understanding Question {question?.questionNo}?
      </span>
      <button
        type="button"
        onClick={() => onAskAI(question)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1.5 text-xs font-semibold text-[#4F46E5] transition-all hover:bg-[#E0E7FF] active:scale-[0.98]"
      >
        <Bot className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Ask AI about Q{question?.questionNo}</span>
      </button>
    </div>
  );
}
