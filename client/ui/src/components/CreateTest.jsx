import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import {
  Check,
  CheckCircle2,
  Copy,
  FilePlus2,
  Loader2,
  Plus,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { RAGDropzone } from './ai/RAGDropzone';

function getTodayDate() {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function generateQuizCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `QNX${num}`;
}

const EMPTY_QUESTION = (questionNo) => ({
  question: '',
  questionNo,
  options: {
    option_A: '',
    option_B: '',
    option_C: '',
  },
  ans: '',
  explanation: '',
});

function CreateTest() {
  const navigate = useNavigate();

  useEffect(() => {
    const auth = async () => {
      try {
        const login = Cookies.get('login');
        const response = await axios.post(
          'https://qnex.onrender.com/authenticate',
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

  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [severity, setSeverity] = useState('info');

  const notify = (message, level = 'info') => {
    setMsg(message);
    setSeverity(level);
    setOpen(true);
  };

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setOpen(false);
  };

  const [test, setTest] = useState({
    testTitle: '',
    description: '',
    duration: '',
    test_id: '',
    createdOn: '',
    questions_: [],
  });

  // UI-only studio metadata
  const [subjectMeta, setSubjectMeta] = useState('');
  const [difficultyMeta, setDifficultyMeta] = useState('Medium');
  const [ragFiles, setRagFiles] = useState([]);
  const [copiedId, setCopiedId] = useState(false);
  const [lastCreatedId, setLastCreatedId] = useState('');
  const [submittingTest, setSubmittingTest] = useState(false);

  const [draftQ, setDraftQ] = useState(() => EMPTY_QUESTION(1));

  // AI generator state
  const [AI, setAI] = useState({
    subject_: '',
    topic_: '',
    description_: '',
    medium_: 'medium',
    no_of_Q: '5',
    duration_: '',
    test_id_: '',
  });
  const [aiLoading, setAiLoading] = useState(false);

  const handleInput = (event) => {
    const { name, value } = event.target;
    if (['testTitle', 'description', 'duration', 'test_id'].includes(name)) {
      setTest((curr) => ({ ...curr, [name]: value }));
    }
  };

  const handleDraftQ = (field, value) => {
    if (['question', 'ans', 'explanation'].includes(field)) {
      setDraftQ((curr) => ({ ...curr, [field]: value }));
    } else if (['option_A', 'option_B', 'option_C'].includes(field)) {
      setDraftQ((curr) => ({
        ...curr,
        options: { ...curr.options, [field]: value },
      }));
    }
  };

  const renumberQuestions = (list) =>
    list.map((q, index) => ({ ...q, questionNo: index + 1 }));

  const addQuestionToList = () => {
    const { question, ans, options } = draftQ;
    if (
      !question.trim() ||
      !ans ||
      !options.option_A.trim() ||
      !options.option_B.trim() ||
      !options.option_C.trim()
    ) {
      notify('Please enter the question, all 3 options, and mark the correct answer.', 'error');
      return;
    }

    const nextQuestions = renumberQuestions([
      ...test.questions_,
      {
        question: question.trim(),
        questionNo: test.questions_.length + 1,
        options: {
          option_A: options.option_A.trim(),
          option_B: options.option_B.trim(),
          option_C: options.option_C.trim(),
        },
        ans,
        explanation: draftQ.explanation?.trim() || '',
      },
    ]);

    setTest((curr) => ({ ...curr, questions_: nextQuestions }));
    setDraftQ(EMPTY_QUESTION(nextQuestions.length + 1));
    notify('Question added to quiz.', 'success');
  };

  const duplicateQuestion = (index) => {
    const source = test.questions_[index];
    if (!source) return;
    const copy = {
      ...source,
      options: { ...source.options },
    };
    const next = [...test.questions_];
    next.splice(index + 1, 0, copy);
    const renumbered = renumberQuestions(next);
    setTest((curr) => ({ ...curr, questions_: renumbered }));
    setDraftQ((curr) => ({ ...curr, questionNo: renumbered.length + 1 }));
    notify(`Duplicated Question ${index + 1}.`, 'info');
  };

  const removeQuestion = (index) => {
    const next = renumberQuestions(test.questions_.filter((_, idx) => idx !== index));
    setTest((curr) => ({ ...curr, questions_: next }));
    setDraftQ((curr) => ({ ...curr, questionNo: next.length + 1 }));
    notify('Question removed.', 'info');
  };

  const updateAddedQuestion = (index, field, value) => {
    setTest((curr) => {
      const updated = curr.questions_.map((q, idx) => {
        if (idx !== index) return q;
        if (['option_A', 'option_B', 'option_C'].includes(field)) {
          return { ...q, options: { ...q.options, [field]: value } };
        }
        return { ...q, [field]: value };
      });
      return { ...curr, questions_: updated };
    });
  };

  const resetDraftQuestion = () => {
    setDraftQ(EMPTY_QUESTION(test.questions_.length + 1));
    notify('Question draft cleared.', 'info');
  };

  const publishTest = async () => {
    if (submittingTest) return;

    const draftComplete =
      draftQ.question.trim() &&
      draftQ.ans &&
      draftQ.options.option_A.trim() &&
      draftQ.options.option_B.trim() &&
      draftQ.options.option_C.trim();

    let questionsPayload = [...test.questions_];
    if (draftComplete) {
      questionsPayload = renumberQuestions([
        ...questionsPayload,
        {
          question: draftQ.question.trim(),
          questionNo: questionsPayload.length + 1,
          options: {
            option_A: draftQ.options.option_A.trim(),
            option_B: draftQ.options.option_B.trim(),
            option_C: draftQ.options.option_C.trim(),
          },
          ans: draftQ.ans,
        },
      ]);
    }

    if (questionsPayload.length === 0) {
      notify('Please add at least 1 complete question before publishing.', 'error');
      return;
    }

    if (!test.testTitle.trim() || !test.duration.trim() || !test.description.trim() || !test.test_id.trim()) {
      notify('Please complete Test Title, Description, Duration, and Test ID.', 'error');
      return;
    }

    const finalPayload = {
      testTitle: test.testTitle.trim(),
      description: test.description.trim(),
      duration: test.duration.trim(),
      test_id: test.test_id.trim(),
      createdOn: getTodayDate(),
      questions_: questionsPayload.map((q) => ({
        question: q.question,
        questionNo: q.questionNo,
        options: {
          option_A: q.options.option_A,
          option_B: q.options.option_B,
          option_C: q.options.option_C,
        },
        ans: q.ans,
      })),
    };

    setSubmittingTest(true);
    try {
      const response = await axios.post('https://qnex.onrender.com/createTest', finalPayload, {
        withCredentials: true,
      });
      notify(response.data.message || 'Quiz processed.', response.data.flag || 'info');

      if (response.data.flag === 'success') {
        setLastCreatedId(finalPayload.test_id);
        setTest({
          testTitle: '',
          description: '',
          duration: '',
          test_id: '',
          createdOn: '',
          questions_: [],
        });
        setDraftQ(EMPTY_QUESTION(1));
        setSubjectMeta('');
      }
    } catch (err) {
      console.error(err);
      notify('Could not publish test. Please try again.', 'error');
    } finally {
      setSubmittingTest(false);
    }
  };

  const handleAIChange = (event) => {
    const { name, value } = event.target;
    setAI((curr) => ({ ...curr, [name]: value }));
  };

  const submitAI = async (event) => {
    event.preventDefault();
    if (aiLoading) return;

    if (!AI.subject_.trim() || !AI.topic_.trim() || !AI.test_id_.trim() || !AI.duration_.trim()) {
      notify('Fill in Subject, Topic, Duration, and Test ID for AI generation.', 'error');
      return;
    }

    setAiLoading(true);
    const input = { ...AI };
    const format = {
      testTitle: '',
      description: '',
      duration: '',
      test_id: '',
      createdOn: '',
      questions_: [
        {
          question: '',
          questionNo: 1,
          options: {
            option_A: '',
            option_B: '',
            option_C: '',
          },
          ans: '',
        },
      ],
    };

    try {
      const response = await axios.post(
        'https://qnex.onrender.com/api/ai',
        { inputObject: input, formatObject: format },
        { withCredentials: true }
      );

      notify(response.data.message || 'AI quiz generated!', response.data.flag || 'success');
      if (response.data.flag === 'success') {
        setLastCreatedId(AI.test_id_);
      }
      setAI({
        subject_: '',
        topic_: '',
        description_: '',
        medium_: 'medium',
        no_of_Q: '5',
        duration_: '',
        test_id_: '',
      });
    } catch (err) {
      console.error('AI API Error:', err.response?.data || err.message);
      notify(err.response?.data?.error || 'AI quiz generation failed. Please try again.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const activeShareId = test.test_id.trim() || lastCreatedId;

  const copyQuizId = async () => {
    if (!activeShareId) return;
    try {
      await navigator.clipboard.writeText(activeShareId);
      setCopiedId(true);
      notify(`Copied Quiz ID "${activeShareId}" to clipboard.`, 'success');
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      notify('Unable to copy automatically. Please copy the ID manually.', 'info');
    }
  };

  const action = (
    <IconButton size="small" aria-label="close" color="inherit" onClick={handleClose}>
      <CloseIcon fontSize="small" />
    </IconButton>
  );

  return (
    <AppShell
      title="Create Test"
      subtitle="Build structured assessments manually or generate questions with AI"
    >
      <div className="space-y-6 pb-24">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN (~65%): Quiz Metadata + Question Builder */}
          <div className="space-y-6 lg:col-span-8">
            {/* Quiz Metadata Card */}
            <section className="qnex-card p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2B7DE9]">
                    <FilePlus2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold text-[#0F172A]">Quiz Details</h2>
                    <p className="text-xs text-[#64748B]">Configure core metadata and shareable quiz ID</p>
                  </div>
                </div>

                {/* Difficulty Pill Selector */}
                <div className="flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                  {['Easy', 'Medium', 'Hard'].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficultyMeta(level)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                        difficultyMeta === level
                          ? 'bg-[#3B82F6] text-white shadow-xs'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="test_title" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Quiz Title
                  </label>
                  <input
                    type="text"
                    id="test_title"
                    name="testTitle"
                    value={test.testTitle}
                    onChange={handleInput}
                    placeholder="e.g., Operating Systems — Process Scheduling"
                    className="qnex-input"
                  />
                </div>

                <div>
                  <label htmlFor="subject_meta" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Subject / Topic
                  </label>
                  <input
                    type="text"
                    id="subject_meta"
                    value={subjectMeta}
                    onChange={(e) => setSubjectMeta(e.target.value)}
                    placeholder="e.g., Computer Science"
                    className="qnex-input"
                  />
                </div>

                <div>
                  <label htmlFor="test_id" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Quiz ID
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      id="test_id"
                      name="test_id"
                      value={test.test_id}
                      onChange={handleInput}
                      placeholder="QNX123"
                      className="qnex-input"
                    />
                    <button
                      type="button"
                      onClick={() => setTest((curr) => ({ ...curr, test_id: generateQuizCode() }))}
                      className="qnex-btn-secondary shrink-0 px-3 py-2 text-xs"
                    >
                      Auto ID
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="description" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Description
                  </label>
                  <input
                    type="text"
                    id="description"
                    name="description"
                    value={test.description}
                    onChange={handleInput}
                    placeholder="Short assessment overview"
                    className="qnex-input"
                  />
                </div>

                <div>
                  <label htmlFor="duration" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Time Limit / Duration
                  </label>
                  <input
                    type="text"
                    id="duration"
                    name="duration"
                    value={test.duration}
                    onChange={handleInput}
                    placeholder="e.g., 30 mins"
                    className="qnex-input"
                  />
                </div>
              </div>
            </section>

            {/* Saved Questions List */}
            {test.questions_.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    Added Questions ({test.questions_.length})
                  </h2>
                  <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    Ready to publish
                  </span>
                </div>

                {test.questions_.map((item, idx) => (
                  <div key={idx} className="qnex-card p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#EFF6FF] text-xs font-bold text-[#2563EB]">
                          {idx + 1}
                        </span>
                        Question {idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => duplicateQuestion(idx)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#475569] transition hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                          title="Duplicate question"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Duplicate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeQuestion(idx)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#E11D48] transition hover:bg-[#FFF1F2]"
                          title="Delete question"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={item.question}
                      onChange={(e) => updateAddedQuestion(idx, 'question', e.target.value)}
                      className="qnex-input mb-3 font-medium"
                    />

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {['A', 'B', 'C'].map((optKey) => {
                        const isCorrect = item.ans === optKey;
                        return (
                          <div
                            key={optKey}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 transition ${
                              isCorrect
                                ? 'border-[#10B981] bg-[#ECFDF5]/70'
                                : 'border-[#E2E8F0] bg-[#F8FAFC]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => updateAddedQuestion(idx, 'ans', optKey)}
                              aria-label={`Mark option ${optKey} as correct`}
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition ${
                                isCorrect
                                  ? 'border-[#10B981] bg-[#10B981] text-white'
                                  : 'border-[#CBD5E1] bg-white text-[#64748B]'
                              }`}
                            >
                              {isCorrect ? <Check className="h-3 w-3" /> : optKey}
                            </button>
                            <input
                              type="text"
                              value={item.options[`option_${optKey}`]}
                              onChange={(e) =>
                                updateAddedQuestion(idx, `option_${optKey}`, e.target.value)
                              }
                              className="w-full bg-transparent text-xs font-medium text-[#0F172A] focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Active Question Composer */}
            <section className="qnex-card p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2B7DE9] text-xs font-bold text-white">
                    {test.questions_.length + 1}
                  </span>
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    Question {test.questions_.length + 1}
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#64748B]">
                  Select the circle next to the correct option
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="Question" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Question Prompt
                  </label>
                  <input
                    type="text"
                    id="Question"
                    name="question"
                    value={draftQ.question}
                    onChange={(e) => handleDraftQ('question', e.target.value)}
                    placeholder="Enter the question statement..."
                    className="qnex-input"
                  />
                </div>

                <div className="space-y-2.5">
                  <span className="block text-xs font-semibold text-[#334155]">
                    Answer Options (Click checkmark to mark correct answer)
                  </span>

                  {['A', 'B', 'C'].map((optKey) => {
                    const isSelected = draftQ.ans === optKey;
                    return (
                      <div
                        key={optKey}
                        className={`flex items-center gap-3 rounded-xl border p-2.5 transition-all ${
                          isSelected
                            ? 'border-[#10B981] bg-[#ECFDF5]/60 ring-2 ring-[#10B981]/15'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] focus-within:border-[#3B82F6] focus-within:bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleDraftQ('ans', optKey)}
                          aria-label={`Set Option ${optKey} as correct answer`}
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                            isSelected
                              ? 'border-[#10B981] bg-[#10B981] text-white shadow-xs'
                              : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#10B981]'
                          }`}
                        >
                          {isSelected ? <Check className="h-4 w-4" /> : optKey}
                        </button>
                        <input
                          type="text"
                          id={`option_${optKey}`}
                          name={`option_${optKey}`}
                          value={draftQ.options[`option_${optKey}`]}
                          onChange={(e) => handleDraftQ(`option_${optKey}`, e.target.value)}
                          placeholder={`Option ${optKey}`}
                          className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                        />
                        {isSelected && (
                          <span className="shrink-0 rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
                            Correct
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div>
                  <label htmlFor="draft-explanation" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Explanation (Optional — for future AI review grounding)
                  </label>
                  <input
                    id="draft-explanation"
                    type="text"
                    value={draftQ.explanation}
                    onChange={(e) => handleDraftQ('explanation', e.target.value)}
                    placeholder="Why is this option correct?"
                    className="qnex-input"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={addQuestionToList}
                    className="qnex-btn-secondary border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Question to Quiz</span>
                  </button>

                  <button
                    type="button"
                    onClick={resetDraftQuestion}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#64748B] transition hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Question</span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN (~35%): AI & Knowledge Source Generator */}
          <aside className="lg:col-span-4">
            <div className="qnex-card overflow-hidden">
              <div className="border-b border-[#E0E7FF] bg-gradient-to-r from-[#EEF2FF] to-[#EFF6FF] px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#6366F1] text-white shadow-sm">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      AI & Knowledge Source Generator
                    </h2>
                    <p className="text-[11px] font-medium text-[#4F46E5]">
                      Auto-build & save a complete quiz
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={submitAI} className="space-y-4 p-6">
                <div>
                  <label htmlFor="ai-subject" className="mb-1 block text-xs font-semibold text-[#334155]">
                    Subject
                  </label>
                  <input
                    id="ai-subject"
                    type="text"
                    name="subject_"
                    value={AI.subject_}
                    onChange={handleAIChange}
                    placeholder="e.g., Data Structures"
                    className="qnex-input"
                  />
                </div>

                <div>
                  <label htmlFor="ai-topic" className="mb-1 block text-xs font-semibold text-[#334155]">
                    Topic Prompt
                  </label>
                  <input
                    id="ai-topic"
                    type="text"
                    name="topic_"
                    value={AI.topic_}
                    onChange={handleAIChange}
                    placeholder="e.g., Binary Trees & Traversals"
                    className="qnex-input"
                  />
                </div>

                <div>
                  <label htmlFor="ai-desc" className="mb-1 block text-xs font-semibold text-[#334155]">
                    Description
                  </label>
                  <input
                    id="ai-desc"
                    type="text"
                    name="description_"
                    value={AI.description_}
                    onChange={handleAIChange}
                    placeholder="Quiz focus or instructions"
                    className="qnex-input"
                  />
                </div>

                {/* Question Count Pills */}
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Question Count
                  </span>
                  <div className="flex items-center gap-2">
                    {['5', '10', '15'].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setAI((curr) => ({ ...curr, no_of_Q: cnt }))}
                        className={`flex-1 rounded-xl border py-2 text-xs font-bold transition-all ${
                          AI.no_of_Q === cnt
                            ? 'border-[#3B82F6] bg-[#EFF6FF] text-[#2563EB]'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
                        }`}
                      >
                        {cnt} Qs
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ai-medium" className="mb-1 block text-xs font-semibold text-[#334155]">
                      Difficulty
                    </label>
                    <select
                      id="ai-medium"
                      name="medium_"
                      value={AI.medium_}
                      onChange={handleAIChange}
                      className="qnex-input"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ai-duration" className="mb-1 block text-xs font-semibold text-[#334155]">
                      Duration
                    </label>
                    <input
                      id="ai-duration"
                      type="text"
                      name="duration_"
                      value={AI.duration_}
                      onChange={handleAIChange}
                      placeholder="20 mins"
                      className="qnex-input"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ai-testid" className="mb-1 block text-xs font-semibold text-[#334155]">
                    Test ID
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="ai-testid"
                      type="text"
                      name="test_id_"
                      value={AI.test_id_}
                      onChange={handleAIChange}
                      placeholder="QNXAI01"
                      className="qnex-input"
                    />
                    <button
                      type="button"
                      onClick={() => setAI((curr) => ({ ...curr, test_id_: generateQuizCode() }))}
                      className="qnex-btn-secondary shrink-0 px-3 py-2 text-xs"
                    >
                      Auto
                    </button>
                  </div>
                </div>

                {/* Future RAG Dropzone */}
                <div className="pt-1">
                  <RAGDropzone files={ragFiles} onFilesChange={setRagFiles} />
                </div>

                <button
                  type="submit"
                  disabled={aiLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-4 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(99,102,241,0.3)] transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Generating Questions...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4" />
                      <span>Generate Questions with AI</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </aside>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="sticky bottom-4 z-20 rounded-2xl border border-[#E2E8F0] bg-white/95 px-5 py-3.5 shadow-[0_10px_30px_-5px_rgba(15,23,42,0.12)] backdrop-blur-md">
          <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2">
                <Share2 className="h-4 w-4 text-[#2B7DE9]" />
                <span className="text-xs font-medium text-[#64748B]">Quiz ID:</span>
                <span className="text-xs font-bold text-[#0F172A]">
                  {activeShareId || 'Not assigned yet'}
                </span>
                {activeShareId && (
                  <button
                    type="button"
                    onClick={copyQuizId}
                    className="ml-1 inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#2563EB] transition hover:bg-[#DBEAFE]"
                  >
                    {copiedId ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-[#10B981]" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <span className="text-xs font-medium text-[#64748B]">
                {test.questions_.length} added question{test.questions_.length === 1 ? '' : 's'}
              </span>
            </div>

            <button
              type="button"
              onClick={publishTest}
              disabled={submittingTest}
              className="qnex-btn-primary px-6 py-2.5"
            >
              {submittingTest ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Publishing Quiz...</span>
                </>
              ) : (
                <span>Publish / Save Quiz</span>
              )}
            </button>
          </div>
        </div>
      </div>

      <Snackbar
        open={open}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        action={action}
      >
        <Alert variant="filled" severity={severity || 'info'}>
          {msg}
        </Alert>
      </Snackbar>
    </AppShell>
  );
}

export { CreateTest };
