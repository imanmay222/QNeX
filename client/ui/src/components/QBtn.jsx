import React from 'react';

function QBtn({
  questions_ = [],
  setQ,
  currentIndex = 0,
  answers = [],
  markedForReview = {},
}) {
  return (
    <div className="qnex-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#2B7DE9]">
            Question Palette
          </span>
          <h3 className="text-sm font-bold text-[#0F172A]">Navigator</h3>
        </div>
        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-bold text-[#2563EB]">
          {answers.filter((a) => a !== null && a !== undefined).length}/{questions_.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {questions_.map((question, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = answers[idx] !== null && answers[idx] !== undefined;
          const isMarked = Boolean(markedForReview[idx]);

          let styleClasses = 'bg-[#F1F5F9] text-[#475569] border-transparent hover:bg-[#E2E8F0]';
          if (isAnswered) {
            styleClasses = 'bg-[#3B82F6] text-white border-[#3B82F6] shadow-xs hover:bg-[#2563EB]';
          } else if (isMarked) {
            styleClasses = 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]';
          }

          return (
            <button
              key={question.questionNo ?? idx}
              type="button"
              onClick={() => setQ(idx)}
              className={`relative flex h-10 w-full items-center justify-center rounded-xl border text-xs font-bold transition-all duration-150 ${styleClasses} ${
                isCurrent ? 'ring-2 ring-[#2B7DE9] ring-offset-2 ring-offset-white' : ''
              }`}
              aria-label={`Jump to question ${question.questionNo}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {question.questionNo}
              {isMarked && isAnswered && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-white bg-[#F59E0B]"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-2 border-t border-[#F1F5F9] pt-4 text-xs font-medium text-[#64748B]">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-[#3B82F6]" />
          <span>Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded border border-[#F59E0B] bg-[#FEF3C7]" />
          <span>Marked for Review</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-[#F1F5F9]" />
          <span>Unvisited / Unanswered</span>
        </div>
      </div>
    </div>
  );
}

export { QBtn };
