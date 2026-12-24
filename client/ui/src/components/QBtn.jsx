import React from 'react';
import { Badge, Card } from './ui';

function QBtn({
  questions_ = [],
  setQ,
  currentIndex = 0,
  answers = [],
  markedForReview = {},
}) {
  const answeredCount = answers.filter((a) => a !== null && a !== undefined).length;

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
            Navigator
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">Jump to any question</p>
        </div>
        <Badge tone="mono">
          {answeredCount}/{questions_.length}
        </Badge>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {questions_.map((question, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = answers[idx] !== null && answers[idx] !== undefined;
          const isMarked = Boolean(markedForReview[idx]);

          let styleClasses =
            'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F1F5F9]';
          if (isAnswered) {
            styleClasses =
              'border-[#4F46E5] bg-[#4F46E5] text-white hover:bg-[#4338CA]';
          } else if (isMarked) {
            styleClasses =
              'border-[#F59E0B] bg-[#FFFBEB] text-[#D97706] hover:bg-[#FEF3C7]';
          }

          return (
            <button
              key={question.questionNo ?? idx}
              type="button"
              onClick={() => setQ(idx)}
              className={`relative flex h-9 w-full items-center justify-center rounded-xl border font-mono text-xs font-bold transition-all duration-150 ${styleClasses} ${
                isCurrent ? 'ring-2 ring-[#4F46E5]/35 ring-offset-2 ring-offset-white' : ''
              }`}
              aria-label={`Jump to question ${question.questionNo}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {question.questionNo}
              {isMarked && isAnswered && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#D97706]"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#F1F5F9] pt-4 text-[11px] font-medium text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#4F46E5]" />
          Answered
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-[#F59E0B] bg-[#FFFBEB]" />
          Marked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-[#E2E8F0] bg-[#F8FAFC]" />
          Unanswered
        </span>
      </div>
    </Card>
  );
}

export { QBtn };
