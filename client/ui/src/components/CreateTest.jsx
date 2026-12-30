import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FilePlus2,
  FileText,
  PenTool,
  Plus,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  UploadCloud,
  Wand2,
  X,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { Badge, Button, Card, Input, Skeleton, Textarea, useToast } from './ui';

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
});

const PROMPT_TEMPLATES = [
  {
    label: 'Binary Trees & Traversals',
    subject: 'Data Structures',
    description:
      'Focus on BST properties, recursion depth, and Preorder / Inorder / Postorder traversals with concise code-tracing questions.',
  },
  {
    label: 'CPU Scheduling & Deadlocks',
    subject: 'Operating Systems',
    description:
      'Cover FCFS, SJF, Round Robin turnaround times, and Coffman conditions for deadlock prevention.',
  },
  {
    label: 'SQL Joins & Normalization',
    subject: 'DBMS',
    description:
      'Include practical scenarios comparing 1NF, 2NF, 3NF, BCNF, and inner vs. outer joins.',
  },
  {
    label: 'React Hooks & State Flow',
    subject: 'Web Development',
    description:
      'Generate conceptual MCQs on useEffect dependencies, memoization, and stale closures.',
  },
];

const AI_WAIT_STEPS = [
  'Structuring topic prompt & difficulty constraints',
  'Requesting quiz questions from the AI model',
  'Validating answer keys & saving by Test ID',
];

function formatBytes(bytes) {
  if (!bytes || Number.isNaN(bytes)) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const DURATION_PRESETS = [10, 15, 20, 30, 45, 60];

function parseDurationParts(value) {
  if (!value || typeof value !== 'string') return { amount: '', unit: 'mins' };
  const lower = value.toLowerCase();
  const numMatch = lower.match(/(\d+)/);
  const amount = numMatch ? numMatch[1] : '';
  const unit = /h|hr|hour/.test(lower) ? 'hrs' : 'mins';
  return { amount, unit };
}

function DurationPicker({ id, label = 'Duration', value, onChange, error, required = false }) {
  const { amount, unit } = parseDurationParts(value);

  const commit = (nextAmount, nextUnit) => {
    const cleaned = String(nextAmount).replace(/[^\d]/g, '');
    if (!cleaned) {
      onChange('');
      return;
    }
    const num = Math.max(1, parseInt(cleaned, 10));
    const unitLabel = nextUnit === 'hrs' ? (num === 1 ? 'hr' : 'hrs') : num === 1 ? 'min' : 'mins';
    onChange(`${num} ${unitLabel}`);
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[#334155]">
        {label}
        {required && <span className="ml-0.5 text-[#E11D48]">*</span>}
      </label>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Clock
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            id={id}
            type="number"
            min="1"
            max={unit === 'hrs' ? 24 : 360}
            value={amount}
            onChange={(e) => commit(e.target.value, unit)}
            placeholder="20"
            className={`qnex-input pl-8 font-mono tracking-wide ${error ? '!border-[#E11D48]' : ''
              }`}
          />
        </div>
        <select
          aria-label={`${label} unit`}
          value={unit}
          onChange={(e) => commit(amount || '1', e.target.value)}
          className="qnex-input w-[84px] shrink-0 px-2.5 text-xs font-semibold"
        >
          <option value="mins">mins</option>
          <option value="hrs">hrs</option>
        </select>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {DURATION_PRESETS.map((mins) => {
          const presetVal = `${mins} mins`;
          const active = value === presetVal;
          return (
            <button
              key={mins}
              type="button"
              onClick={() => onChange(presetVal)}
              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${active
                ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]'
                : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                }`}
            >
              {mins}m
            </button>
          );
        })}
      </div>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-[#E11D48]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function getOptionKeys(optionsObj) {
  const base = ['A', 'B', 'C'];
  if (optionsObj && Object.prototype.hasOwnProperty.call(optionsObj, 'option_D') && optionsObj.option_D !== undefined) {
    return ['A', 'B', 'C', 'D'];
  }
  return base;
}

function CreateTest() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  const modeParam = searchParams.get('mode');
  const initialMode = modeParam === 'ai' ? 'ai' : modeParam === 'pdf' ? 'pdf' : 'manual';
  const [activeMode, setActiveMode] = useState(initialMode);

  useEffect(() => {
    const param = searchParams.get('mode');
    if (param === 'ai') setActiveMode('ai');
    else if (param === 'pdf') setActiveMode('pdf');
    else if (param === 'manual') setActiveMode('manual');
  }, [searchParams]);

  const switchMode = (nextMode) => {
    setActiveMode(nextMode);
    if (nextMode === 'ai') setSearchParams({ mode: 'ai' });
    else if (nextMode === 'pdf') setSearchParams({ mode: 'pdf' });
    else setSearchParams({});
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

  // Manual quiz builder state
  const [test, setTest] = useState({
    testTitle: '',
    description: '',
    duration: '',
    test_id: '',
    createdOn: '',
    questions_: [],
  });
  const [draftQ, setDraftQ] = useState(() => EMPTY_QUESTION(1));
  const [fieldErrors, setFieldErrors] = useState({});
  const [copiedId, setCopiedId] = useState(false);
  const [lastCreatedId, setLastCreatedId] = useState('');
  const [submittingTest, setSubmittingTest] = useState(false);

  // AI generator state (wired to POST /api/ai)
  const [AI, setAI] = useState({
    subject_: '',
    topic_: '',
    description_: '',
    medium_: 'medium',
    no_of_Q: '5',
    duration_: '20 mins',
    test_id_: '',
  });
  const [aiErrors, setAiErrors] = useState({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStep, setAiStep] = useState(0);

  // PDF upload state
  const pdfInputRef = useRef(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfDragging, setPdfDragging] = useState(false);
  const [pdfPrompt, setPdfPrompt] = useState('');
  const [pdfError, setPdfError] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);

  const handlePdfSelect = (fileList) => {
    setPdfError('');
    const file = fileList?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setPdfError('Please upload a valid .pdf file.');
      toast('Only PDF files are supported for this uploader.', 'error');
      return;
    }
    setPdfFile(file);
    toast(`Attached "${file.name}". Add an optional prompt below if needed.`, 'success');
  };

  const handlePdfGenerate = async () => {
    if (pdfLoading) return;
    if (!pdfFile) {
      setPdfError('Upload a PDF file first.');
      toast('Please upload a PDF file before generating MCQs.', 'error');
      return;
    }
    if (!pdfPrompt.trim()) {
      setPdfError('Enter an extra prompt for the LLM.');
      toast('Please enter an extra prompt for the LLM.', 'error');
      return;
    }
    if (!AI.test_id_.trim() || !AI.duration_.trim()) {
      setAiErrors((curr) => ({
        ...curr,
        ...(!AI.test_id_.trim() ? { test_id_: 'Test ID is required.' } : {}),
        ...(!AI.duration_.trim() ? { duration_: 'Duration is required.' } : {}),
      }));
      toast('Set a Test ID and Duration in the right panel first.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', pdfFile);
    formData.append('prompt', pdfPrompt.trim());
    formData.append('test_id', AI.test_id_.trim());
    formData.append('no_of_Q', String(AI.no_of_Q));
    formData.append('difficulty', AI.medium_);
    formData.append('duration', AI.duration_.trim());

    setPdfLoading(true);
    setPdfError('');
    try {
      const response = await axios.post(
        'http://localhost:8080/pdf/upload',
        formData,
        { withCredentials: true }
      );

      const message =
        response.data?.message ||
        response.data?.msg ||
        'PDF quiz generated successfully!';
      const flag = response.data?.flag || 'success';

      toast(message, flag);

      if (flag === 'success') {
        setLastCreatedId(AI.test_id_.trim());
        setPdfFile(null);
        setPdfPrompt('');
        setAI((curr) => ({ ...curr, test_id_: '' }));
      }
    } catch (err) {
      console.error('PDF Upload Error:', err.response?.data || err.message);
      toast(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          'PDF quiz generation failed. Please try again.',
        'error'
      );
    } finally {
      setPdfLoading(false);
    }
  };

  // Cycle animated waiting steps while /api/ai runs
  useEffect(() => {
    if (!aiLoading) {
      setAiStep(0);
      return;
    }
    const interval = window.setInterval(() => {
      setAiStep((curr) => (curr + 1) % AI_WAIT_STEPS.length);
    }, 1800);
    return () => window.clearInterval(interval);
  }, [aiLoading]);

  const handleInput = (event) => {
    const { name, value } = event.target;
    if (['testTitle', 'description', 'duration', 'test_id'].includes(name)) {
      setTest((curr) => ({ ...curr, [name]: value }));
      if (fieldErrors[name]) {
        setFieldErrors((curr) => ({ ...curr, [name]: '' }));
      }
    }
  };

  const handleDraftQ = (field, value) => {
    if (['question', 'ans'].includes(field)) {
      setDraftQ((curr) => ({ ...curr, [field]: value }));
    } else if (['option_A', 'option_B', 'option_C', 'option_D'].includes(field)) {
      setDraftQ((curr) => ({
        ...curr,
        options: { ...curr.options, [field]: value },
      }));
    }
    if (fieldErrors.draft) {
      setFieldErrors((curr) => ({ ...curr, draft: '' }));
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
      setFieldErrors((curr) => ({
        ...curr,
        draft: 'Enter the question text, all options, and select the correct answer.',
      }));
      toast('Complete all question fields and mark the correct answer.', 'error');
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
          ...(options.option_D !== undefined && options.option_D.trim()
            ? { option_D: options.option_D.trim() }
            : {}),
        },
        ans,
      },
    ]);

    setTest((curr) => ({ ...curr, questions_: nextQuestions }));
    setDraftQ(EMPTY_QUESTION(nextQuestions.length + 1));
    setFieldErrors((curr) => ({ ...curr, draft: '' }));
    toast(`Added Question ${nextQuestions.length}.`, 'success');
  };

  const duplicateQuestion = (index) => {
    const source = test.questions_[index];
    if (!source) return;
    const copy = { ...source, options: { ...source.options } };
    const next = [...test.questions_];
    next.splice(index + 1, 0, copy);
    const renumbered = renumberQuestions(next);
    setTest((curr) => ({ ...curr, questions_: renumbered }));
    setDraftQ((curr) => ({ ...curr, questionNo: renumbered.length + 1 }));
    toast(`Duplicated Question ${index + 1}.`, 'info');
  };

  const removeQuestion = (index) => {
    const next = renumberQuestions(test.questions_.filter((_, idx) => idx !== index));
    setTest((curr) => ({ ...curr, questions_: next }));
    setDraftQ((curr) => ({ ...curr, questionNo: next.length + 1 }));
    toast('Question removed.', 'info');
  };

  const updateAddedQuestion = (index, field, value) => {
    setTest((curr) => {
      const updated = curr.questions_.map((q, idx) => {
        if (idx !== index) return q;
        if (['option_A', 'option_B', 'option_C', 'option_D'].includes(field)) {
          return { ...q, options: { ...q.options, [field]: value } };
        }
        return { ...q, [field]: value };
      });
      return { ...curr, questions_: updated };
    });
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
            ...(draftQ.options.option_D !== undefined && draftQ.options.option_D.trim()
              ? { option_D: draftQ.options.option_D.trim() }
              : {}),
          },
          ans: draftQ.ans,
        },
      ]);
    }

    const nextErrors = {};
    if (!test.testTitle.trim()) nextErrors.testTitle = 'Quiz title is required.';
    if (!test.description.trim()) nextErrors.description = 'Add a short description.';
    if (!test.duration.trim()) nextErrors.duration = 'Set a duration (e.g., 20 mins).';
    if (!test.test_id.trim()) nextErrors.test_id = 'Set or auto-generate a Test ID.';
    if (questionsPayload.length === 0) {
      nextErrors.draft = 'Add at least 1 complete question before publishing.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      toast('Please complete the highlighted fields before publishing.', 'error');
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
      const response = await axios.post('http://localhost:8080/createTest', finalPayload, {
        withCredentials: true,
      });
      toast(response.data.message || 'Quiz processed.', response.data.flag || 'info');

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
        setFieldErrors({});
      }
    } catch (err) {
      console.error(err);
      toast('Could not publish test. Please try again.', 'error');
    } finally {
      setSubmittingTest(false);
    }
  };

  const handleAIChange = (event) => {
    const { name, value } = event.target;
    setAI((curr) => ({ ...curr, [name]: value }));
    if (aiErrors[name]) {
      setAiErrors((curr) => ({ ...curr, [name]: '' }));
    }
  };

  const applyTemplate = (tpl) => {
    setAI((curr) => ({
      ...curr,
      subject_: tpl.subject,
      topic_: tpl.label,
      description_: tpl.description,
    }));
    setAiErrors({});
    toast(`Loaded "${tpl.label}" prompt guidance.`, 'info');
  };

  const submitAI = async (event) => {
    event.preventDefault();
    if (aiLoading) return;

    const nextErrors = {};
    if (!AI.subject_.trim()) nextErrors.subject_ = 'Subject is required.';
    if (!AI.topic_.trim()) nextErrors.topic_ = 'Topic is required.';
    if (!AI.duration_.trim()) nextErrors.duration_ = 'Duration is required.';
    if (!AI.test_id_.trim()) nextErrors.test_id_ = 'Test ID is required.';

    if (Object.keys(nextErrors).length > 0) {
      setAiErrors(nextErrors);
      toast('Fill in Subject, Topic, Duration, and Test ID for AI generation.', 'error');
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
        'http://localhost:8080/api/ai',
        { inputObject: input, formatObject: format },
        { withCredentials: true }
      );

      toast(response.data.message || 'AI quiz generated!', response.data.flag || 'success');
      if (response.data.flag === 'success') {
        setLastCreatedId(AI.test_id_.trim());
        setAI({
          subject_: '',
          topic_: '',
          description_: '',
          medium_: 'medium',
          no_of_Q: '5',
          duration_: '20 mins',
          test_id_: '',
        });
      }
    } catch (err) {
      console.error('AI API Error:', err.response?.data || err.message);
      toast(err.response?.data?.error || 'AI quiz generation failed. Please try again.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const activeShareId =
    activeMode === 'ai' || activeMode === 'pdf'
      ? AI.test_id_.trim() || lastCreatedId
      : test.test_id.trim() || lastCreatedId;

  const copyQuizId = async (idToCopy) => {
    const target = idToCopy || activeShareId;
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target);
      setCopiedId(true);
      toast(`Copied Test ID "${target}" to clipboard.`, 'success');
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      toast('Clipboard unavailable. Please copy the ID manually.', 'info');
    }
  };

  return (
    <AppShell
      title="Create Test"
      subtitle="Craft structured assessments manually or generate a complete quiz with AI."
      headerRight={
        <div
          role="tablist"
          aria-label="Creation mode"
          className="relative grid grid-cols-3 rounded-full border border-[#E2E8F0] bg-[#F1F5F9] p-1"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1 top-1 h-[calc(100%-8px)] w-[calc((100%-8px)/3)] rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)] transition-transform duration-200 ease-out"
            style={{
              transform:
                activeMode === 'ai'
                  ? 'translateX(100%)'
                  : activeMode === 'pdf'
                    ? 'translateX(200%)'
                    : 'translateX(0%)',
            }}
          />
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'manual'}
            onClick={() => switchMode('manual')}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${activeMode === 'manual' ? 'text-[#0F172A]' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
          >
            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Manual</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'ai'}
            onClick={() => switchMode('ai')}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${activeMode === 'ai' ? 'text-[#0F172A]' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#4F46E5]" aria-hidden="true" />
            <span>AI Prompt</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'pdf'}
            onClick={() => switchMode('pdf')}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${activeMode === 'pdf' ? 'text-[#0F172A]' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
          >
            <FileText className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
            <span>From PDF</span>
          </button>
        </div>
      }
    >
      {/* MANUAL BUILDER */}
      {activeMode === 'manual' && (
        <div className="space-y-6 pb-20">
          {/* Quiz Metadata Card */}
          <Card className="p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <FilePlus2 className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">Quiz Metadata</h2>
                  <p className="text-xs text-[#64748B]">Configure title, duration, and shareable Test ID.</p>
                </div>
              </div>

              {test.test_id.trim() && (
                <button
                  type="button"
                  onClick={() => copyQuizId(test.test_id.trim())}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-mono text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-white"
                  title="Copy Test ID"
                >
                  <span>{test.test_id.trim()}</span>
                  {copiedId ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#64748B]" />
                  )}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="test_title"
                name="testTitle"
                label="Quiz Title"
                value={test.testTitle}
                onChange={handleInput}
                error={fieldErrors.testTitle}
                placeholder="e.g., Operating Systems — Process Scheduling"
                required
                wrapperClassName="sm:col-span-2"
              />

              <Input
                id="description"
                name="description"
                label="Description"
                value={test.description}
                onChange={handleInput}
                error={fieldErrors.description}
                placeholder="Brief overview of what this quiz covers"
                required
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DurationPicker
                  id="duration"
                  label="Duration"
                  value={test.duration}
                  onChange={(nextVal) => {
                    setTest((curr) => ({ ...curr, duration: nextVal }));
                    if (fieldErrors.duration) {
                      setFieldErrors((curr) => ({ ...curr, duration: '' }));
                    }
                  }}
                  error={fieldErrors.duration}
                  required
                />

                <div>
                  <label
                    htmlFor="test_id"
                    className="mb-1.5 block text-xs font-semibold text-[#334155]"
                  >
                    Test ID <span className="text-[#E11D48]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="test_id"
                      type="text"
                      name="test_id"
                      value={test.test_id}
                      onChange={handleInput}
                      placeholder="QNX1234"
                      className={`qnex-input font-mono tracking-wide ${fieldErrors.test_id ? '!border-[#E11D48]' : ''
                        }`}
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      className="shrink-0"
                      onClick={() => {
                        setTest((curr) => ({ ...curr, test_id: generateQuizCode() }));
                        setFieldErrors((curr) => ({ ...curr, test_id: '' }));
                      }}
                    >
                      Auto
                    </Button>
                  </div>
                  {fieldErrors.test_id && (
                    <p className="mt-1.5 text-xs font-medium text-[#E11D48]">{fieldErrors.test_id}</p>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Saved Questions List */}
          {test.questions_.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-[#0F172A]">Added Questions</h2>
                  <Badge tone="mono">{test.questions_.length}</Badge>
                </div>
                <Badge tone="success">Ready to publish</Badge>
              </div>

              {test.questions_.map((item, idx) => {
                const optionKeys = getOptionKeys(item.options);
                return (
                  <Card key={`${item.questionNo}-${idx}`} className="qnex-card-enter p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#EEF2FF] font-mono text-[11px] font-bold text-[#4F46E5]">
                          {idx + 1}
                        </span>
                        Question {idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => duplicateQuestion(idx)}
                          aria-label={`Duplicate question ${idx + 1}`}
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Duplicate</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(idx)}
                          className="!text-[#E11D48] hover:!bg-[#FFF1F2]"
                          aria-label={`Delete question ${idx + 1}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </Button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={item.question}
                      aria-label={`Question ${idx + 1} text`}
                      onChange={(e) => updateAddedQuestion(idx, 'question', e.target.value)}
                      className="qnex-input mb-3 font-medium"
                    />

                    <div
                      className={`grid grid-cols-1 gap-2.5 ${optionKeys.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                        }`}
                    >
                      {optionKeys.map((optKey) => {
                        const isCorrect = item.ans === optKey;
                        return (
                          <div
                            key={optKey}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors ${isCorrect
                              ? 'border-[#059669] bg-[#ECFDF5]'
                              : 'border-[#E2E8F0] bg-[#F8FAFC]'
                              }`}
                          >
                            <button
                              type="button"
                              onClick={() => updateAddedQuestion(idx, 'ans', optKey)}
                              aria-label={`Mark option ${optKey} as correct`}
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-colors ${isCorrect
                                ? 'bg-[#059669] text-white'
                                : 'border border-[#CBD5E1] bg-white text-[#475569] hover:border-[#059669]'
                                }`}
                            >
                              {isCorrect ? <Check className="h-3.5 w-3.5" /> : optKey}
                            </button>
                            <input
                              type="text"
                              value={item.options[`option_${optKey}`] || ''}
                              aria-label={`Question ${idx + 1} option ${optKey}`}
                              onChange={(e) =>
                                updateAddedQuestion(idx, `option_${optKey}`, e.target.value)
                              }
                              className="w-full bg-transparent text-xs font-medium text-[#0F172A] focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                );
              })}
            </section>
          )}

          {/* Active Question Composer */}
          <Card className="p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#4F46E5] font-mono text-xs font-bold text-white">
                  {test.questions_.length + 1}
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Compose Question {test.questions_.length + 1}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Click an option letter pill to mark it as the correct answer.
                  </p>
                </div>
              </div>
            </div>

            {fieldErrors.draft && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-medium text-[#BE123C]"
              >
                {fieldErrors.draft}
              </div>
            )}

            <div className="space-y-4">
              <Input
                id="Question"
                name="question"
                label="Question Statement"
                value={draftQ.question}
                onChange={(e) => handleDraftQ('question', e.target.value)}
                placeholder="Write a clear, unambiguous question..."
              />

              <div className="space-y-2.5">
                <span className="block text-xs font-semibold text-[#334155]">
                  Answer Options
                </span>

                {['A', 'B', 'C', 'D'].map((optKey) => {
                  const isSelected = draftQ.ans === optKey;
                  return (
                    <div
                      key={optKey}
                      className={`flex items-center gap-3 rounded-xl border p-2.5 transition-all ${isSelected
                        ? 'border-[#059669] bg-[#ECFDF5] ring-2 ring-[#059669]/15'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] focus-within:border-[#4F46E5] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#4F46E5]/15'
                        }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleDraftQ('ans', optKey)}
                        aria-label={`Set Option ${optKey} as correct answer`}
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${isSelected
                          ? 'bg-[#059669] text-white'
                          : 'border border-[#CBD5E1] bg-white text-[#475569] hover:border-[#059669]'
                          }`}
                      >
                        {isSelected ? <Check className="h-3.5 w-3.5" /> : optKey}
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
                        <Badge tone="success" className="shrink-0">
                          Correct
                        </Badge>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button variant="secondary" onClick={addQuestionToList}>
                  <Plus className="h-4 w-4 text-[#4F46E5]" />
                  <span>Add Question</span>
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDraftQ(EMPTY_QUESTION(test.questions_.length + 1));
                    setFieldErrors((curr) => ({ ...curr, draft: '' }));
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Draft</span>
                </Button>
              </div>
            </div>
          </Card>

          {/* Sticky Bottom Publish Bar */}
          <div className="sticky bottom-4 z-20 rounded-2xl border border-[#E2E8F0] bg-white/90 px-5 py-3.5 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.18)] backdrop-blur-md">
            <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5">
                  <Share2 className="h-3.5 w-3.5 text-[#4F46E5]" aria-hidden="true" />
                  <span className="text-xs text-[#64748B]">Test ID:</span>
                  <span className="font-mono text-xs font-bold text-[#0F172A]">
                    {activeShareId || 'UNASSIGNED'}
                  </span>
                  {activeShareId && (
                    <button
                      type="button"
                      onClick={() => copyQuizId(activeShareId)}
                      aria-label="Copy Test ID"
                      className="ml-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#4F46E5] ring-1 ring-[#E2E8F0] transition-colors hover:bg-[#EEF2FF]"
                    >
                      {copiedId ? (
                        <>
                          <CheckCircle2 className="h-3 w-3 text-[#059669]" />
                          <span>Copied</span>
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

                <span className="font-mono text-xs font-medium text-[#64748B]">
                  {test.questions_.length} saved Q{test.questions_.length === 1 ? '' : 's'}
                </span>
              </div>

              <Button
                variant="primary"
                onClick={publishTest}
                loading={submittingTest}
                className="px-6"
              >
                <span>{submittingTest ? 'Publishing...' : 'Publish Quiz'}</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* GENERATE WITH AI (wired to POST /api/ai) */}
      {activeMode === 'ai' && (
        <form onSubmit={submitAI} className="grid grid-cols-1 gap-6 lg:grid-cols-12" noValidate>
          {/* Left: Prompt & Topic Guidance */}
          <div className="space-y-5 lg:col-span-7">
            <Card className="p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                    <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">Prompt & Topic Studio</h2>
                    <p className="text-xs text-[#64748B]">
                      Guide the AI model with a subject, topic, and specific instructions.
                    </p>
                  </div>
                </div>
                <Badge tone="primary">POST /api/ai</Badge>
              </div>

              {/* Starter Template Chips */}
              <div className="mb-5">
                <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Prompt Starters
                </span>
                <div className="flex flex-wrap gap-2">
                  {PROMPT_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:border-[#C7D2FE] hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                    >
                      <Sparkles className="h-3 w-3 text-[#4F46E5]" aria-hidden="true" />
                      <span>{tpl.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    id="ai-subject"
                    name="subject_"
                    label="Subject"
                    value={AI.subject_}
                    onChange={handleAIChange}
                    error={aiErrors.subject_}
                    placeholder="e.g., Computer Science"
                    required
                  />
                  <Input
                    id="ai-topic"
                    name="topic_"
                    label="Topic"
                    value={AI.topic_}
                    onChange={handleAIChange}
                    error={aiErrors.topic_}
                    placeholder="e.g., Binary Trees"
                    required
                  />
                </div>

                <Textarea
                  id="ai-desc"
                  name="description_"
                  label="Instructions / Description"
                  rows={5}
                  value={AI.description_}
                  onChange={handleAIChange}
                  placeholder="Describe the depth, question style, key subtopics, or pitfalls you want covered..."
                />
              </div>
            </Card>

            {/* Multi-step Animated Skeleton / Shimmer Loader during /api/ai execution */}
            {aiLoading && (
              <Card className="qnex-card-enter border-[#C7D2FE] bg-white p-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#4F46E5]" />
                    <span className="text-xs font-bold text-[#0F172A]">
                      {AI_WAIT_STEPS[aiStep]}...
                    </span>
                  </div>
                  <Badge tone="mono">
                    {aiStep + 1}/{AI_WAIT_STEPS.length}
                  </Badge>
                </div>

                <div className="space-y-3">
                  <Skeleton className="h-4 w-3/4" />
                  <div className="grid grid-cols-3 gap-2.5">
                    <Skeleton className="h-9 rounded-xl" />
                    <Skeleton className="h-9 rounded-xl" />
                    <Skeleton className="h-9 rounded-xl" />
                  </div>
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </Card>
            )}
          </div>

          {/* Right: Parameters & Generate Action */}
          <aside className="lg:col-span-5">
            <Card className="sticky top-24 p-6">
              <div className="mb-5 border-b border-[#F1F5F9] pb-4">
                <h2 className="text-sm font-bold text-[#0F172A]">Generation Parameters</h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  The generated quiz is automatically saved under your Test ID.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="ai-testid"
                    className="mb-1.5 block text-xs font-semibold text-[#334155]"
                  >
                    Test ID <span className="text-[#E11D48]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="ai-testid"
                      type="text"
                      name="test_id_"
                      value={AI.test_id_}
                      onChange={handleAIChange}
                      placeholder="QNXAI01"
                      className={`qnex-input font-mono tracking-wide ${aiErrors.test_id_ ? '!border-[#E11D48]' : ''
                        }`}
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      className="shrink-0"
                      onClick={() => {
                        setAI((curr) => ({ ...curr, test_id_: generateQuizCode() }));
                        setAiErrors((curr) => ({ ...curr, test_id_: '' }));
                      }}
                    >
                      Auto
                    </Button>
                  </div>
                  {aiErrors.test_id_ && (
                    <p className="mt-1.5 text-xs font-medium text-[#E11D48]">{aiErrors.test_id_}</p>
                  )}
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Question Count
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {['5', '10', '15', '20'].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setAI((curr) => ({ ...curr, no_of_Q: cnt }))}
                        className={`rounded-xl border py-2 font-mono text-xs font-bold transition-colors ${AI.no_of_Q === cnt
                          ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
                          }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Difficulty
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {['easy', 'medium', 'hard'].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setAI((curr) => ({ ...curr, medium_: level }))}
                        className={`rounded-xl border py-2 text-xs font-semibold capitalize transition-colors ${AI.medium_ === level
                          ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
                          }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <DurationPicker
                  id="ai-duration"
                  label="Duration"
                  value={AI.duration_}
                  onChange={(nextVal) => {
                    setAI((curr) => ({ ...curr, duration_: nextVal }));
                    if (aiErrors.duration_) {
                      setAiErrors((curr) => ({ ...curr, duration_: '' }));
                    }
                  }}
                  error={aiErrors.duration_}
                  required
                />

                {/* Payload Preview Summary */}
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-bold text-[#0F172A]">Blueprint Summary</span>
                    <Badge tone="mono" className="text-[10px]">
                      {AI.no_of_Q} Qs
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-y-1.5 text-[#64748B]">
                    <span>Difficulty</span>
                    <span className="text-right font-semibold capitalize text-[#0F172A]">
                      {AI.medium_}
                    </span>
                    <span>Duration</span>
                    <span className="text-right font-mono font-semibold text-[#0F172A]">
                      {AI.duration_ || '—'}
                    </span>
                    <span>Test ID</span>
                    <span className="text-right font-mono font-semibold text-[#0F172A]">
                      {AI.test_id_ || '—'}
                    </span>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={aiLoading}
                  className="w-full"
                >
                  {!aiLoading && <Wand2 className="h-4 w-4" aria-hidden="true" />}
                  <span>{aiLoading ? 'Generating Quiz...' : 'Generate Quiz with AI'}</span>
                </Button>

                {lastCreatedId && (
                  <div className="flex items-center justify-between rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs">
                    <span className="font-medium text-[#065F46]">
                      Last created: <strong className="font-mono">{lastCreatedId}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => copyQuizId(lastCreatedId)}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] ring-1 ring-[#A7F3D0]"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </button>
                  </div>
                )}
              </div>
            </Card>
          </aside>
        </form>
      )}

      {/* GENERATE FROM PDF (PDF uploader + extra prompt + same quiz options) */}
      {activeMode === 'pdf' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handlePdfGenerate();
          }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          noValidate
        >
          {/* Left: PDF Uploader + Extra Prompt */}
          <div className="space-y-5 lg:col-span-7">
            <Card className="p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F9FF] text-[#0284C7]">
                    <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">PDF Source & Extra Prompt</h2>
                    <p className="text-xs text-[#64748B]">
                      Upload your PDF and add extra instructions for the LLM.
                    </p>
                  </div>
                </div>
                <Badge tone="sky">PDF</Badge>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => pdfInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    pdfInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setPdfDragging(true);
                }}
                onDragLeave={() => setPdfDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setPdfDragging(false);
                  handlePdfSelect(e.dataTransfer.files);
                }}
                className={`group cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-colors ${pdfDragging
                  ? 'border-[#4F46E5] bg-[#EEF2FF]/70'
                  : pdfFile
                    ? 'border-[#A5B4FC] bg-[#F8FAFC]'
                    : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#4F46E5] hover:bg-[#EEF2FF]/40'
                  }`}
              >
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    handlePdfSelect(e.target.files);
                    e.target.value = '';
                  }}
                />
                <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#4F46E5] shadow-xs transition-transform group-hover:scale-105">
                  <UploadCloud className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  {pdfFile
                    ? 'Click or drop a different PDF to replace'
                    : 'Drop your PDF here or click to browse'}
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  Supports PDF documents (.pdf)
                </p>
              </div>

              {pdfError && (
                <p className="mt-2.5 text-xs font-medium text-[#E11D48]" role="alert">
                  {pdfError}
                </p>
              )}

              {pdfFile && (
                <div className="qnex-card-enter mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#4F46E5]">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#0F172A]">
                        {pdfFile.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#64748B]">
                        {formatBytes(pdfFile.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPdfFile(null);
                      setPdfError('');
                    }}
                    aria-label="Remove uploaded PDF"
                    className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="mt-5">
                <Textarea
                  id="pdf-additional-prompt"
                  label="Extra Prompt for LLM"
                  rows={4}
                  value={pdfPrompt}
                  onChange={(e) => setPdfPrompt(e.target.value)}
                  placeholder="e.g., Focus on Chapter 2 definitions, include scenario-based MCQs, and avoid duplicate concepts..."
                />
              </div>
            </Card>
          </div>

          {/* Right: Same Generation Parameters */}
          <aside className="lg:col-span-5">
            <Card className="sticky top-24 p-6">
              <div className="mb-5 border-b border-[#F1F5F9] pb-4">
                <h2 className="text-sm font-bold text-[#0F172A]">Generation Parameters</h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  The generated quiz is automatically saved under your Test ID.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="pdf-testid"
                    className="mb-1.5 block text-xs font-semibold text-[#334155]"
                  >
                    Test ID <span className="text-[#E11D48]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="pdf-testid"
                      type="text"
                      name="test_id_"
                      value={AI.test_id_}
                      onChange={handleAIChange}
                      placeholder="QNXPDF01"
                      className={`qnex-input font-mono tracking-wide ${aiErrors.test_id_ ? '!border-[#E11D48]' : ''
                        }`}
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      className="shrink-0"
                      onClick={() => {
                        setAI((curr) => ({ ...curr, test_id_: generateQuizCode() }));
                        setAiErrors((curr) => ({ ...curr, test_id_: '' }));
                      }}
                    >
                      Auto
                    </Button>
                  </div>
                  {aiErrors.test_id_ && (
                    <p className="mt-1.5 text-xs font-medium text-[#E11D48]">{aiErrors.test_id_}</p>
                  )}
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Question Count
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {['5', '10', '15', '20'].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setAI((curr) => ({ ...curr, no_of_Q: cnt }))}
                        className={`rounded-xl border py-2 font-mono text-xs font-bold transition-colors ${AI.no_of_Q === cnt
                          ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
                          }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-[#334155]">
                    Difficulty
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {['easy', 'medium', 'hard'].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setAI((curr) => ({ ...curr, medium_: level }))}
                        className={`rounded-xl border py-2 text-xs font-semibold capitalize transition-colors ${AI.medium_ === level
                          ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
                          }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <DurationPicker
                  id="pdf-duration"
                  label="Duration"
                  value={AI.duration_}
                  onChange={(nextVal) => {
                    setAI((curr) => ({ ...curr, duration_: nextVal }));
                    if (aiErrors.duration_) {
                      setAiErrors((curr) => ({ ...curr, duration_: '' }));
                    }
                  }}
                  error={aiErrors.duration_}
                  required
                />

                {/* Payload Preview Summary */}
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-bold text-[#0F172A]">Blueprint Summary</span>
                    <Badge tone="mono" className="text-[10px]">
                      {AI.no_of_Q} Qs
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-y-1.5 text-[#64748B]">
                    <span>PDF</span>
                    <span className="truncate text-right font-semibold text-[#0F172A]">
                      {pdfFile ? pdfFile.name : '—'}
                    </span>
                    <span>Difficulty</span>
                    <span className="text-right font-semibold capitalize text-[#0F172A]">
                      {AI.medium_}
                    </span>
                    <span>Duration</span>
                    <span className="text-right font-mono font-semibold text-[#0F172A]">
                      {AI.duration_ || '—'}
                    </span>
                    <span>Test ID</span>
                    <span className="text-right font-mono font-semibold text-[#0F172A]">
                      {AI.test_id_ || '—'}
                    </span>
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" loading={pdfLoading} className="w-full">
                  {!pdfLoading && <Wand2 className="h-4 w-4" aria-hidden="true" />}
                  <span>{pdfLoading ? 'Generating MCQs...' : 'Generate MCQs from PDF'}</span>
                </Button>
              </div>
            </Card>
          </aside>
        </form>
      )}
    </AppShell>
  );
}

export { CreateTest };
