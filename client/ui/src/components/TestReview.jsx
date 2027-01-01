import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Hash,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { ReviewChatbot } from './ai/ReviewChatbot';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ReviewCardFooter,
  ScoreRing,
  Skeleton,
} from './ui';

function getOptionKeys(optionsObj) {
  const keys = ['A', 'B', 'C'];
  if (optionsObj?.option_D) keys.push('D');
  return keys;
}

function normalizeAns(value) {
  return String(value || '').replace(/^option_/i, '').trim().toUpperCase();
}

function TestReview() {
  const navigate = useNavigate();
  const { username, id } = useParams();
  const [q, setQ] = useState(null);
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'correct' | 'incorrect'
  const [chatOpen, setChatOpen] = useState(false);
  const [focusedQuestion, setFocusedQuestion] = useState(null);

  const handleAskAIForQuestion = (ques) => {
    setFocusedQuestion(ques);
    setChatOpen(true);
  };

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
    if (id) Cookies.set('test_id', id);
    if (username) Cookies.set('username', username);
  }, [id, username]);

  useEffect(() => {
    let active = true;
    const loadReview = async () => {
      setLoading(true);
      try {
        const [response1, response2] = await Promise.all([
          axios.get(`http://localhost:8080/reviewTest/${username}/${id}`, {
            withCredentials: true,
          }),
          axios.get(`http://localhost:8080/findtest/${id}`, {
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
    const userAnswer = normalizeAns(responses[index]);
    const correctAnswer = normalizeAns(ques.ans);
    const isUnanswered = !userAnswer;
    const isCorrect = userAnswer === correctAnswer;
    return {
      ...ques,
      ans: correctAnswer,
      userAnswer,
      status: isUnanswered ? 'unanswered' : isCorrect ? 'correct' : 'incorrect',
    };
  });

  const correctCount = analyzedQuestions.filter((item) => item.status === 'correct').length;
  const incorrectCount = analyzedQuestions.filter((item) => item.status === 'incorrect').length;
  const totalQuestions = questions.length;
  const scorePct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const filteredQuestions = analyzedQuestions.filter((item) => {
    if (filter === 'correct') return item.status === 'correct';
    if (filter === 'incorrect') return item.status === 'incorrect';
    return true;
  });

  return (
    <AppShell
      title={quizDoc?.testTitle || 'Test Review'}
      subtitle="Compare your submitted choices against the correct answer key."
      headerRight={
        <Button variant="secondary" size="sm" onClick={() => navigate('/reviewTest')}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to archive</span>
        </Button>
      }
    >
      {loading ? (
        <div className="space-y-5">
          <Card className="flex items-center gap-6 p-6">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-52" />
              <div className="flex gap-2">
                <Skeleton className="h-7 w-24 rounded-full" />
                <Skeleton className="h-7 w-24 rounded-full" />
                <Skeleton className="h-7 w-24 rounded-full" />
              </div>
            </div>
          </Card>
          <Card className="space-y-3 p-6">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </Card>
        </div>
      ) : quizDoc ? (
        <div className="space-y-6">
          {/* Hero Score Summary Card */}
          <Card className="p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="flex items-center gap-5">
                <ScoreRing
                  value={scorePct}
                  size={104}
                  strokeWidth={9}
                  label={`${scorePct}%`}
                  sublabel="Accuracy"
                />
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="mono">
                      <Hash className="h-3 w-3 text-[#4F46E5]" aria-hidden="true" />
                      {quizDoc.test_id}
                    </Badge>
                    {attemptDoc?.attemptedOn && (
                      <Badge tone="default">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        <span className="font-mono">{attemptDoc.attemptedOn}</span>
                      </Badge>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-[#0F172A] sm:text-xl">
                    Score Summary
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    You answered <strong className="font-mono text-[#0F172A]">{correctCount}</strong> out of{' '}
                    <strong className="font-mono text-[#0F172A]">{totalQuestions}</strong> questions correctly.
                  </p>
                </div>
              </div>

              {/* Clean Stat Pills */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-2.5">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-center">
                  <p className="text-[11px] font-semibold text-[#64748B]">Total</p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-[#0F172A]">
                    {totalQuestions}
                  </p>
                </div>
                <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-center">
                  <p className="text-[11px] font-semibold text-[#4F46E5]">Score</p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-[#4F46E5]">
                    {correctCount}/{totalQuestions}
                  </p>
                </div>
                <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-center">
                  <p className="text-[11px] font-semibold text-[#059669]">Correct</p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-[#059669]">
                    {correctCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-center">
                  <p className="text-[11px] font-semibold text-[#E11D48]">Incorrect</p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-[#E11D48]">
                    {incorrectCount}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Filter Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#F1F5F9] pt-4">
              {[
                { id: 'all', label: 'All', count: totalQuestions },
                { id: 'correct', label: 'Correct', count: correctCount },
                { id: 'incorrect', label: 'Incorrect', count: incorrectCount },
              ].map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#4F46E5] bg-[#4F46E5] text-white'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[11px] ${
                        active ? 'text-white/85' : 'text-[#64748B]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Question-by-Question Breakdown */}
          <section className="space-y-4">
            {filteredQuestions.length === 0 ? (
              <Card className="p-4">
                <EmptyState
                  title="No questions in this filter"
                  description="Switch back to All to inspect every question in this assessment."
                  action={
                    <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
                      Show all questions
                    </Button>
                  }
                />
              </Card>
            ) : (
              filteredQuestions.map((ques, idx) => {
                const isCorrect = ques.status === 'correct';
                const isIncorrect = ques.status === 'incorrect';
                const optionKeys = getOptionKeys(ques.options);

                return (
                  <Card
                    key={`${ques.questionNo}-${idx}`}
                    className="qnex-card-enter overflow-hidden"
                  >
                    <div className="p-6">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                          Question {ques.questionNo}
                        </span>

                        {isCorrect ? (
                          <Badge tone="success">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Correct
                          </Badge>
                        ) : isIncorrect ? (
                          <Badge tone="danger">
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Incorrect
                          </Badge>
                        ) : (
                          <Badge tone="default">
                            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Unanswered
                          </Badge>
                        )}
                      </div>

                      <h3 className="text-base font-semibold leading-relaxed text-[#0F172A]">
                        {ques.question}
                      </h3>

                      <div className="mt-4 space-y-2.5">
                        {optionKeys.map((optKey) => {
                          const optText = ques.options?.[`option_${optKey}`];
                          const isOptionCorrect = optKey === ques.ans;
                          const isUserChoice = optKey === ques.userAnswer;

                          let boxStyle = 'border-[#E2E8F0] bg-white text-[#334155]';
                          if (isOptionCorrect) {
                            boxStyle = 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] font-semibold';
                          } else if (isUserChoice && !isOptionCorrect) {
                            boxStyle = 'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239] font-semibold';
                          }

                          return (
                            <div
                              key={optKey}
                              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm ${boxStyle}`}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                                    isOptionCorrect
                                      ? 'bg-[#059669] text-white'
                                      : isUserChoice
                                        ? 'bg-[#E11D48] text-white'
                                        : 'bg-[#F1F5F9] text-[#64748B]'
                                  }`}
                                >
                                  {optKey}
                                </span>
                                <span>{optText}</span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                {isUserChoice && (
                                  <Badge
                                    tone={isOptionCorrect ? 'success' : 'danger'}
                                    className="text-[10px]"
                                  >
                                    Your answer
                                  </Badge>
                                )}
                                {isOptionCorrect && (
                                  <Badge tone="success" className="text-[10px]">
                                    Correct key
                                  </Badge>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Question-focused AI Chatbot trigger */}
                    <ReviewCardFooter
                      question={ques}
                      attempt={attemptDoc}
                      quiz={quizDoc}
                      onAskAI={handleAskAIForQuestion}
                    />
                  </Card>
                );
              })
            )}
          </section>

          <div className="flex justify-center pt-2">
            <Button variant="secondary" onClick={() => navigate('/reviewTest')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Review Archive</span>
            </Button>
          </div>
        </div>
      ) : (
        <Card className="p-4">
          <EmptyState
            title="Could not load review"
            description="We could not locate the submission or question set for this assessment."
            action={
              <Button variant="primary" size="sm" onClick={() => navigate('/reviewTest')}>
                Back to archive
              </Button>
            }
          />
        </Card>
      )}

      {/* Animated Review Chatbot (Demo + Backend Integration Hook) */}
      <ReviewChatbot
        isOpen={chatOpen}
        onToggle={() => setChatOpen((prev) => !prev)}
        onClose={() => setChatOpen(false)}
        testId={quizDoc?.test_id || id}
        testTitle={quizDoc?.testTitle || ''}
        activeQuestion={focusedQuestion}
        onClearQuestion={() => setFocusedQuestion(null)}
      />
    </AppShell>
  );
}

export { TestReview };
