import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useLocation, useNavigate } from 'react-router-dom';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Flag,
  Hash,
  Loader2,
  Send,
  X,
} from 'lucide-react';
import { QBtn } from './QBtn';
import { AITutorDrawer } from './ai/AITutorDrawer';

function Test() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [severity, setSeverity] = useState('error');
  const [test, setTest] = useState({});
  const [tracker, setTracker] = useState(0);
  const [ans, setAns] = useState([]);
  const [marked, setMarked] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!location.state || !Array.isArray(location.state) || !location.state[0]) {
      navigate('/404');
      return;
    }
    const loaded = location.state[0];
    setTest(loaded);
    setAns(Array(loaded?.questions_?.length || 0).fill(null));
    setTracker(0);
    setMarked({});
  }, [location.state, navigate]);

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setOpen(false);
  };

  const questions = test?.questions_ || [];
  const totalQuestions = questions.length;
  const currentQ = questions[tracker];

  const prev = () => {
    setTracker((curr) => (curr <= 0 ? 0 : curr - 1));
  };

  const next = () => {
    setTracker((curr) => (curr >= totalQuestions - 1 ? curr : curr + 1));
  };

  const setQ = (index) => {
    if (index >= 0 && index < totalQuestions) {
      setTracker(index);
    }
  };

  const handleOptionChange = (value) => {
    setAns((curr) => {
      const updated = [...curr];
      updated[tracker] = value;
      return updated;
    });
  };

  const toggleMarkForReview = () => {
    setMarked((curr) => ({ ...curr, [tracker]: !curr[tracker] }));
  };

  const attemptedCount = ans.filter((val) => val !== null && val !== undefined).length;
  const notAttemptedCount = Math.max(0, totalQuestions - attemptedCount);
  const progressPct = totalQuestions > 0 ? Math.round(((tracker + 1) / totalQuestions) * 100) : 0;

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const test_id = test?.test_id;
      const testTitle = test?.testTitle;
      const username = Cookies.get('username');
      const ansObj = { ans, test_id, testTitle, username };
      const response = await axios.post('https://qnex.onrender.com/reviewTest', ansObj, {
        withCredentials: true,
      });

      if (response.data.flag === 'success') {
        navigate('/dashboard');
        return;
      }

      setMsg(response.data.message || 'Submission failed.');
      setSeverity('error');
      setOpen(true);
    } catch (err) {
      console.error(err);
      setMsg('Unable to submit quiz. Please try again.');
      setSeverity('error');
      setOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  const action = (
    <IconButton size="small" aria-label="close" color="inherit" onClick={handleClose}>
      <CloseIcon fontSize="small" />
    </IconButton>
  );

  if (!test?.testTitle) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FB]">
        <div className="qnex-card flex items-center gap-3 px-6 py-4">
          <Loader2 className="h-5 w-5 animate-spin text-[#2B7DE9]" />
          <span className="text-sm font-semibold text-[#334155]">Loading assessment...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#0F172A]">
      {/* Top Sticky Progress Header */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2B7DE9] to-[#1D63DC] text-sm font-extrabold text-white shadow-sm">
                Q
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-[#0F172A]">{test.testTitle}</h1>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <Hash className="h-3.5 w-3.5 text-[#2B7DE9]" />
                    {test.test_id}
                  </span>
                  {test.description && <span className="hidden sm:inline">• {test.description}</span>}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#2563EB]">
                Question {tracker + 1} of {totalQuestions}
              </span>
              {test.duration && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155]">
                  <Clock className="h-3.5 w-3.5 text-[#2B7DE9]" />
                  <span>{test.duration}</span>
                </span>
              )}
            </div>
          </div>

          {/* Live Visual Progress Bar */}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
            <div
              className="h-full rounded-full bg-[#3B82F6] transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Active Test Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Question Canvas (~70% / 8 cols) */}
          <section className="space-y-5 lg:col-span-8">
            <div className="qnex-card p-6 sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#2563EB]">
                  Question {currentQ?.questionNo}
                </span>
                {marked[tracker] && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#B45309]">
                    <Flag className="h-3.5 w-3.5" />
                    Marked for Review
                  </span>
                )}
              </div>

              <h2 className="text-lg font-semibold leading-relaxed text-[#0F172A] sm:text-xl">
                {currentQ?.question}
              </h2>

              <div className="mt-6 space-y-3">
                {['A', 'B', 'C'].map((optKey) => {
                  const optText = currentQ?.options?.[`option_${optKey}`];
                  const isSelected = ans[tracker] === optKey;

                  return (
                    <label
                      key={optKey}
                      className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all duration-200 ${
                        isSelected
                          ? 'border-[#3B82F6] bg-[#EFF6FF] text-[#1E3A8A] shadow-xs'
                          : 'border-[#E2E8F0] bg-white text-[#334155] hover:border-[#93C5FD] hover:bg-[#F8FAFC]'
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
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-all ${
                          isSelected
                            ? 'border-[#3B82F6] bg-[#3B82F6] text-white'
                            : 'border-[#CBD5E1] bg-white text-[#64748B]'
                        }`}
                      >
                        {optKey}
                      </span>
                      <span className={`text-sm sm:text-base ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                        {optText}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Bottom Navigation Bar */}
            <div className="qnex-card flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={prev}
                  disabled={tracker === 0}
                  className="qnex-btn-secondary"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={toggleMarkForReview}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all ${
                    marked[tracker]
                      ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#B45309]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#F59E0B]/60 hover:bg-[#FEF3C7]/40'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{marked[tracker] ? 'Marked' : 'Mark for Review'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={next}
                  disabled={tracker >= totalQuestions - 1}
                  className="qnex-btn-secondary"
                >
                  <span>Next Question</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowConfirm(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(16,185,129,0.28)] transition-all hover:bg-[#059669] active:scale-[0.99]"
                >
                  <Send className="h-4 w-4" />
                  <span>Submit Quiz</span>
                </button>
              </div>
            </div>
          </section>

          {/* Right Question Palette Sidebar (~30% / 4 cols) */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-4">
              <QBtn
                questions_={questions}
                setQ={setQ}
                currentIndex={tracker}
                answers={ans}
                markedForReview={marked}
              />

              <div className="qnex-card border-[#E0E7FF] bg-[#EEF2FF]/60 p-4">
                <p className="text-xs font-bold text-[#4338CA]">Need a conceptual nudge?</p>
                <p className="mt-1 text-xs text-[#475569]">
                  Ask the QNeX AI Tutor for a Socratic hint without revealing the answer.
                </p>
                <button
                  type="button"
                  onClick={() => setTutorOpen(true)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#4F46E5] shadow-xs ring-1 ring-[#C7D2FE] transition hover:bg-[#EEF2FF]"
                >
                  <Bot className="h-4 w-4" />
                  <span>Open Socratic Hint Mode</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Floating Socratic AI Tutor Pill Button */}
      <button
        type="button"
        onClick={() => setTutorOpen(true)}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_25px_-5px_rgba(99,102,241,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-5px_rgba(99,102,241,0.55)] active:scale-[0.98]"
      >
        <Bot className="h-4 w-4" />
        <span>Ask QNeX Tutor</span>
      </button>

      {/* Slide-Over Socratic AI Tutor Drawer */}
      <AITutorDrawer
        isOpen={tutorOpen}
        onClose={() => setTutorOpen(false)}
        mode="socratic"
        questionContext={currentQ}
      />

      {/* Submit Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-[2px]"
            onClick={() => !submitting && setShowConfirm(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.2)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#0F172A]">Submit Assessment?</h3>
                  <p className="text-xs text-[#64748B]">Review your summary before final submission</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !submitting && setShowConfirm(false)}
                className="rounded-lg p-1 text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                aria-label="Close confirmation modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                <p className="text-[11px] font-semibold text-[#64748B]">Total</p>
                <p className="mt-1 text-xl font-extrabold text-[#0F172A]">{totalQuestions}</p>
              </div>
              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-center">
                <p className="text-[11px] font-semibold text-[#2563EB]">Attempted</p>
                <p className="mt-1 text-xl font-extrabold text-[#2563EB]">{attemptedCount}</p>
              </div>
              <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-3 text-center">
                <p className="text-[11px] font-semibold text-[#E11D48]">Unanswered</p>
                <p className="mt-1 text-xl font-extrabold text-[#E11D48]">{notAttemptedCount}</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirm(false)}
                className="qnex-btn-secondary"
              >
                Continue Test
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#059669] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>Confirm & Submit</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <Snackbar
        open={open}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        action={action}
      >
        <Alert variant="filled" severity={severity}>
          {msg}
        </Alert>
      </Snackbar>
    </div>
  );
}

export { Test };
