import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Hash,
  Loader2,
  Send,
} from 'lucide-react';
import { QBtn } from './QBtn';
import { Badge, Button, Card, Modal, useToast } from './ui';

function parseDurationToSeconds(durationStr) {
  if (!durationStr || typeof durationStr !== 'string') return 0;
  const lower = durationStr.toLowerCase();

  let total = 0;
  const hoursMatch = lower.match(/(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours)/);
  const minsMatch = lower.match(/(\d+(?:\.\d+)?)\s*(m|min|mins|minute|minutes)/);
  const secsMatch = lower.match(/(\d+(?:\.\d+)?)\s*(s|sec|secs|second|seconds)/);

  if (hoursMatch) total += Math.round(parseFloat(hoursMatch[1]) * 3600);
  if (minsMatch) total += Math.round(parseFloat(minsMatch[1]) * 60);
  if (secsMatch) total += Math.round(parseFloat(secsMatch[1]));

  if (total === 0) {
    const bareNumber = parseFloat(lower);
    if (!Number.isNaN(bareNumber) && bareNumber > 0) {
      total = Math.round(bareNumber * 60);
    }
  }
  return total;
}

function formatTimer(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

function getOptionKeys(optionsObj) {
  const keys = ['A', 'B', 'C'];
  if (optionsObj?.option_D) keys.push('D');
  return keys;
}

function Test() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const initialTest =
    Array.isArray(location.state) && location.state[0] ? location.state[0] : {};

  const [test] = useState(initialTest);
  const [tracker, setTracker] = useState(0);
  const [ans, setAns] = useState(() =>
    Array(initialTest?.questions_?.length || 0).fill(null)
  );
  const [marked, setMarked] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const initialSeconds = useMemo(
    () => parseDurationToSeconds(initialTest?.duration),
    [initialTest?.duration]
  );
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (!location.state || !Array.isArray(location.state) || !location.state[0]) {
      navigate('/404');
    }
  }, [location.state, navigate]);

  // Countdown timer tick
  useEffect(() => {
    if (initialSeconds <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((curr) => (curr > 0 ? curr - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [initialSeconds]);

  const questions = test?.questions_ || [];
  const totalQuestions = questions.length;
  const currentQ = questions[tracker];
  const optionKeys = useMemo(() => getOptionKeys(currentQ?.options), [currentQ]);

  const prev = useCallback(() => {
    setTracker((curr) => (curr <= 0 ? 0 : curr - 1));
  }, []);

  const next = useCallback(() => {
    setTracker((curr) => (curr >= totalQuestions - 1 ? curr : curr + 1));
  }, [totalQuestions]);

  const setQ = (index) => {
    if (index >= 0 && index < totalQuestions) {
      setTracker(index);
    }
  };

  const handleOptionChange = useCallback(
    (value) => {
      setAns((curr) => {
        const updated = [...curr];
        updated[tracker] = value;
        return updated;
      });
    },
    [tracker]
  );

  const toggleMarkForReview = () => {
    setMarked((curr) => ({ ...curr, [tracker]: !curr[tracker] }));
  };

  // Keyboard shortcuts: A/B/C/(D) or 1/2/3/(4) to select, ArrowLeft/ArrowRight to navigate
  useEffect(() => {
    const onKeyDown = (event) => {
      if (showConfirm) return;
      const tag = event.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key;
      if (key === 'ArrowLeft') {
        event.preventDefault();
        prev();
        return;
      }
      if (key === 'ArrowRight') {
        event.preventDefault();
        next();
        return;
      }

      const upper = key.toUpperCase();
      if (optionKeys.includes(upper)) {
        event.preventDefault();
        handleOptionChange(upper);
        return;
      }

      const numIdx = parseInt(key, 10) - 1;
      if (numIdx >= 0 && numIdx < optionKeys.length) {
        event.preventDefault();
        handleOptionChange(optionKeys[numIdx]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfirm, optionKeys, prev, next, handleOptionChange]);

  const attemptedCount = ans.filter((val) => val !== null && val !== undefined).length;
  const notAttemptedCount = Math.max(0, totalQuestions - attemptedCount);
  const progressPct = totalQuestions > 0 ? Math.round((attemptedCount / totalQuestions) * 100) : 0;

  // Timer visual state: Indigo normal -> Amber <5 min -> Rose <1 min with subtle pulse
  const isCritical = initialSeconds > 0 && secondsLeft < 60;
  const isWarning = initialSeconds > 0 && secondsLeft >= 60 && secondsLeft < 300;
  const timerClasses = isCritical
    ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48] qnex-timer-pulse'
    : isWarning
      ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]'
      : 'border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5]';

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const test_id = test?.test_id;
      const testTitle = test?.testTitle;
      const username = Cookies.get('username');
      const ansObj = { ans, test_id, testTitle, username };
      const response = await axios.post('http://localhost:8080/reviewTest', ansObj, {
        withCredentials: true,
      });

      if (response.data.flag === 'success') {
        toast('Assessment submitted successfully.', 'success');
        navigate('/dashboard');
        return;
      }

      toast(response.data.message || 'Submission failed.', 'error');
    } catch (err) {
      console.error(err);
      toast('Unable to submit quiz. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!test?.testTitle) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <Card className="flex items-center gap-3 px-6 py-4">
          <Loader2 className="h-4 w-4 animate-spin text-[#4F46E5]" />
          <span className="text-sm font-semibold text-[#334155]">Loading assessment...</span>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Distraction-Free Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4F46E5] text-xs font-extrabold text-white">
                Q
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold text-[#0F172A] sm:text-base">
                  {test.testTitle}
                </h1>
                <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1 font-mono font-medium">
                    <Hash className="h-3 w-3 text-[#4F46E5]" aria-hidden="true" />
                    {test.test_id}
                  </span>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden font-mono sm:inline">
                    {attemptedCount}/{totalQuestions} answered
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Badge tone="mono" className="hidden py-1 sm:inline-flex">
                Q{tracker + 1}/{totalQuestions}
              </Badge>

              {(initialSeconds > 0 || test.duration) && (
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold transition-colors ${timerClasses}`}
                  aria-live={isCritical ? 'polite' : 'off'}
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{initialSeconds > 0 ? formatTimer(secondsLeft) : test.duration}</span>
                </div>
              )}

              <Button
                variant="success"
                size="sm"
                onClick={() => setShowConfirm(true)}
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Submit</span>
              </Button>
            </div>
          </div>

          {/* Smooth Horizontal Progress Bar */}
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
            <div
              className="h-full rounded-full bg-[#4F46E5] transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Focus Workspace */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Question Card */}
          <section className="space-y-4 lg:col-span-8">
            <Card key={tracker} className="qnex-question-enter p-6 sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4">
                <Badge tone="primary" className="font-mono">
                  QUESTION {currentQ?.questionNo}
                </Badge>
                {marked[tracker] && (
                  <Badge tone="warning">
                    <Flag className="h-3 w-3" aria-hidden="true" />
                    Marked for review
                  </Badge>
                )}
              </div>

              <h2 className="text-lg font-semibold leading-relaxed text-[#0F172A] sm:text-[21px]">
                {currentQ?.question}
              </h2>

              <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
                {optionKeys.map((optKey, idx) => {
                  const optText = currentQ?.options?.[`option_${optKey}`];
                  const isSelected = ans[tracker] === optKey;

                  return (
                    <label
                      key={optKey}
                      className={`group flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition-all duration-150 ${
                        isSelected
                          ? 'border-[#4F46E5] bg-[#EEF2FF]/75 ring-2 ring-[#4F46E5]/15'
                          : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q${tracker}`}
                        value={optKey}
                        checked={isSelected}
                        onChange={() => handleOptionChange(optKey)}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors ${
                            isSelected
                              ? 'bg-[#4F46E5] text-white'
                              : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] group-hover:border-[#CBD5E1]'
                          }`}
                        >
                          {isSelected ? <Check className="h-4 w-4" /> : optKey}
                        </span>
                        <span
                          className={`text-sm sm:text-[15px] ${
                            isSelected ? 'font-semibold text-[#0F172A]' : 'font-medium text-[#334155]'
                          }`}
                        >
                          {optText}
                        </span>
                      </div>
                      <span className="qnex-keycap hidden shrink-0 sm:inline-flex" aria-hidden="true">
                        {idx + 1}
                      </span>
                    </label>
                  );
                })}
              </div>
            </Card>

            {/* Navigation Footer */}
            <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="secondary" size="sm" onClick={prev} disabled={tracker === 0}>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </Button>

                <button
                  type="button"
                  onClick={toggleMarkForReview}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    marked[tracker]
                      ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#D97706]'
                      : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{marked[tracker] ? 'Marked' : 'Mark'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={next}
                  disabled={tracker >= totalQuestions - 1}
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </Card>

            {/* Subtle Keyboard Shortcut Legend */}
            <div className="hidden flex-wrap items-center justify-center gap-4 pt-1 text-[11px] text-[#64748B] sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <kbd className="qnex-keycap">A</kbd>
                <kbd className="qnex-keycap">B</kbd>
                <kbd className="qnex-keycap">C</kbd>
                <span>or</span>
                <kbd className="qnex-keycap">1</kbd>–<kbd className="qnex-keycap">3</kbd>
                <span>Select option</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="qnex-keycap">←</kbd>
                <kbd className="qnex-keycap">→</kbd>
                <span>Navigate questions</span>
              </span>
            </div>
          </section>

          {/* Question Navigator Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <QBtn
                questions_={questions}
                setQ={setQ}
                currentIndex={tracker}
                answers={ans}
                markedForReview={marked}
              />

              <Card className="p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#475569]">Answered</span>
                  <span className="font-mono font-bold text-[#059669]">{attemptedCount}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#475569]">Remaining</span>
                  <span className="font-mono font-bold text-[#64748B]">{notAttemptedCount}</span>
                </div>
                <Button
                  variant="success"
                  size="md"
                  className="mt-4 w-full"
                  onClick={() => setShowConfirm(true)}
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Finish & Submit</span>
                </Button>
              </Card>
            </div>
          </aside>
        </div>
      </main>

      {/* Submit Confirmation Modal */}
      <Modal
        open={showConfirm}
        onClose={() => !submitting && setShowConfirm(false)}
        title="Submit assessment?"
        subtitle="Review your progress before sending your answers."
        icon={CheckCircle2}
        iconTone="success"
      >
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
            <p className="text-[11px] font-semibold text-[#64748B]">Total</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#0F172A]">{totalQuestions}</p>
          </div>
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-center">
            <p className="text-[11px] font-semibold text-[#059669]">Answered</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#059669]">{attemptedCount}</p>
          </div>
          <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-3 text-center">
            <p className="text-[11px] font-semibold text-[#E11D48]">Unanswered</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#E11D48]">{notAttemptedCount}</p>
          </div>
        </div>

        {notAttemptedCount > 0 && (
          <p className="mt-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#B45309]">
            You still have <strong className="font-mono">{notAttemptedCount}</strong> unanswered question
            {notAttemptedCount === 1 ? '' : 's'}. You can go back or submit as is.
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            variant="secondary"
            disabled={submitting}
            onClick={() => setShowConfirm(false)}
          >
            Keep working
          </Button>
          <Button
            variant="success"
            loading={submitting}
            onClick={handleSubmit}
          >
            <span>{submitting ? 'Submitting...' : 'Confirm & Submit'}</span>
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export { Test };
