import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate, useParams } from 'react-router-dom';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  HelpCircle,
  Loader2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { AITutorDrawer } from './ai/AITutorDrawer';

function TestReview() {
  const navigate = useNavigate();
  const { username, id } = useParams();
  const [q, setQ] = useState(null);
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'incorrect' | 'correct'
  const [tutorOpen, setTutorOpen] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState(null);

  useEffect(() => {
    const auth = async () => {
      try {
        const login = Cookies.get('login');
        const response = await axios.post(
          'http://localhost:8080/authenticate',
          { login },
          { withCredentials: true }
        );
        if (response.data.flag === 'false') {
          navigate('/');
        }
      } catch (err) {
        console.error(err.message);
      }
    };
    auth();
  }, [navigate]);

  useEffect(() => {
    let active = true;
    const loadReview = async () => {
      setLoading(true);
      try {
        const [response1, response2] = await Promise.all([
          axios.get(`http://localhost:8080/reviewTest/${username}/${id}`, {
            withCredentials: true,
          }),
          axios.get(`http://localhost:8080/findTest/${id}`, {
            withCredentials: true,
          }),
        ]);

        if (!active) return;
        setTest(response1.data.Tests);
        setQ(response2.data.find);
      } catch (err) {
        console.error(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadReview();
    return () => {
      active = false;
    };
  }, [username, id]);

  const quizDoc = Array.isArray(q) && q.length > 0 ? q[0] : null;
  const attemptDoc = Array.isArray(test) && test.length > 0 ? test[0] : null;
  const questions = quizDoc?.questions_ || [];
  const responses = attemptDoc?.response || [];

  const analyzedQuestions = questions.map((ques, index) => {
    const userAnswer = responses[index];
    const isUnanswered = !userAnswer;
    const isCorrect = userAnswer === ques.ans;
    return {
      ...ques,
      userAnswer,
      status: isUnanswered ? 'unanswered' : isCorrect ? 'correct' : 'incorrect',
    };
  });

  const correctCount = analyzedQuestions.filter((item) => item.status === 'correct').length;
  const incorrectCount = analyzedQuestions.filter((item) => item.status === 'incorrect').length;
  const unansweredCount = analyzedQuestions.filter((item) => item.status === 'unanswered').length;

  const totalQuestions = questions.length;
  const scorePct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const filteredQuestions = analyzedQuestions.filter((item) => {
    if (filter === 'incorrect') return item.status === 'incorrect';
    if (filter === 'correct') return item.status === 'correct';
    return true;
  });

  const openAITutorForQuestion = (quesItem) => {
    setActiveQuestion(quesItem);
    setTutorOpen(true);
  };

  return (
    <AppShell
      title="Review Test"
      subtitle={quizDoc?.testTitle ? `${quizDoc.testTitle} • Question-by-question breakdown` : 'Assessment analysis'}
      headerRight={
        <button
          type="button"
          onClick={() => navigate('/reviewTest')}
          className="qnex-btn-secondary py-2 text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Back to Archive</span>
        </button>
      }
    >
      {loading ? (
        <div className="space-y-5">
          <div className="qnex-card flex animate-pulse items-center gap-4 p-6">
            <Loader2 className="h-5 w-5 animate-spin text-[#2B7DE9]" />
            <span className="text-sm font-semibold text-[#64748B]">Loading test breakdown...</span>
          </div>
        </div>
      ) : quizDoc ? (
        <div className="space-y-6">
          {/* Top Score & Analytics Summary Card */}
          <section className="qnex-card p-6">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="flex items-center gap-5">
                <div className="h-24 w-24 shrink-0">
                  <CircularProgressbar
                    value={scorePct}
                    text={`${scorePct}%`}
                    styles={buildStyles({
                      textSize: '22px',
                      textColor: '#0F172A',
                      pathColor: scorePct >= 75 ? '#10B981' : scorePct >= 45 ? '#3B82F6' : '#FB7185',
                      trailColor: '#E2E8F0',
                    })}
                  />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#2B7DE9]">
                    Performance Summary
                  </span>
                  <h2 className="mt-0.5 text-xl font-bold text-[#0F172A]">{quizDoc.testTitle}</h2>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Score: <strong className="text-[#0F172A]">{correctCount}/{totalQuestions}</strong>
                    {attemptDoc?.attemptedOn && ` • Attempted on ${attemptDoc.attemptedOn}`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-[#059669]">Correct</p>
                  <p className="mt-0.5 text-xl font-extrabold text-[#059669]">{correctCount}</p>
                </div>
                <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-[#E11D48]">Incorrect</p>
                  <p className="mt-0.5 text-xl font-extrabold text-[#E11D48]">{incorrectCount}</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-[#64748B]">Unanswered</p>
                  <p className="mt-0.5 text-xl font-extrabold text-[#64748B]">{unansweredCount}</p>
                </div>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: `All Questions (${totalQuestions})` },
                  { id: 'incorrect', label: `Incorrect Only (${incorrectCount})` },
                  { id: 'correct', label: `Correct Only (${correctCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      filter === tab.id
                        ? 'bg-[#3B82F6] text-white shadow-xs'
                        : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Question-by-Question Review Cards */}
          <section className="space-y-4">
            {filteredQuestions.length === 0 ? (
              <div className="qnex-card p-8 text-center text-sm font-medium text-[#64748B]">
                No questions match this filter.
              </div>
            ) : (
              filteredQuestions.map((ques, idx) => {
                const isCorrect = ques.status === 'correct';
                const isIncorrect = ques.status === 'incorrect';

                return (
                  <article key={`${ques.questionNo}-${idx}`} className="qnex-card overflow-hidden">
                    <div className="p-6">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                          Question {ques.questionNo}
                        </span>

                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Correct
                          </span>
                        ) : isIncorrect ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1F2] px-3 py-1 text-xs font-bold text-[#E11D48]">
                            <XCircle className="h-3.5 w-3.5" />
                            Incorrect
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-bold text-[#64748B]">
                            <HelpCircle className="h-3.5 w-3.5" />
                            Unanswered
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-semibold leading-relaxed text-[#0F172A]">
                        {ques.question}
                      </h3>

                      <div className="mt-4 space-y-2.5">
                        {['A', 'B', 'C'].map((optKey) => {
                          const optText = ques.options?.[`option_${optKey}`];
                          const isOptionCorrect = optKey === ques.ans;
                          const isUserChoice = optKey === ques.userAnswer;

                          let boxStyle = 'border-[#E2E8F0] bg-white text-[#334155]';
                          if (isOptionCorrect) {
                            boxStyle = 'border-[#10B981] bg-[#ECFDF5]/80 text-[#065F46] font-semibold';
                          } else if (isUserChoice && !isOptionCorrect) {
                            boxStyle = 'border-[#FB7185] bg-[#FFF1F2] text-[#9F1239] font-semibold';
                          }

                          return (
                            <div
                              key={optKey}
                              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm ${boxStyle}`}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                    isOptionCorrect
                                      ? 'bg-[#10B981] text-white'
                                      : isUserChoice
                                        ? 'bg-[#FB7185] text-white'
                                        : 'bg-[#F1F5F9] text-[#64748B]'
                                  }`}
                                >
                                  {optKey}
                                </span>
                                <span>{optText}</span>
                              </div>

                              <div className="flex items-center gap-2">
                                {isUserChoice && (
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                      isOptionCorrect
                                        ? 'bg-[#10B981]/15 text-[#047857]'
                                        : 'bg-[#FB7185]/20 text-[#BE123C]'
                                    }`}
                                  >
                                    Your Answer
                                  </span>
                                )}
                                {isOptionCorrect && (
                                  <span className="rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#047857]">
                                    Correct Answer
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Built-in Explanation & AI Deep-Dive Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                        <Sparkles className="h-3.5 w-3.5 text-[#6366F1]" />
                        Want a step-by-step breakdown with source citations?
                      </span>
                      <button
                        type="button"
                        onClick={() => openAITutorForQuestion(ques)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-[#DBEAFE]"
                      >
                        <Bot className="h-3.5 w-3.5" />
                        <span>Explain with AI Tutor</span>
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </section>

          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => navigate('/reviewTest')}
              className="qnex-btn-primary px-6"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Review Page</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="qnex-card p-8 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">Could not load this test review.</p>
          <button
            type="button"
            onClick={() => navigate('/reviewTest')}
            className="qnex-btn-primary mt-4"
          >
            Return to Review Archive
          </button>
        </div>
      )}

      {/* Citation Review Mode Drawer */}
      <AITutorDrawer
        isOpen={tutorOpen}
        onClose={() => setTutorOpen(false)}
        mode="citation"
        questionContext={activeQuestion}
      />
    </AppShell>
  );
}

export { TestReview };
