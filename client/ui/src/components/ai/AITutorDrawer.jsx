import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Lock,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { CitationBadge } from './CitationBadge';

/**
 * Slide-over interactive AI Tutor Drawer ready for future streaming RAG/LLM endpoints.
 * Supports two modes:
 * - 'socratic': Guided Hint Mode (during active test; never reveals the direct answer)
 * - 'citation': Citation Review Mode (during post-test review; explains with source citations)
 */
export function AITutorDrawer({
  isOpen,
  onClose,
  mode = 'citation',
  questionContext = null,
}) {
  const isSocratic = mode === 'socratic';
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [contextKey, setContextKey] = useState('');
  const feedEndRef = useRef(null);
  const textareaRef = useRef(null);
  const msgCounterRef = useRef(1);

  const nextId = (prefix) => {
    msgCounterRef.current += 1;
    return `${prefix}-${msgCounterRef.current}`;
  };

  const quickPrompts = isSocratic
    ? [
        'Give me a conceptual hint',
        'How should I eliminate wrong options?',
        'Break down the key term in this question',
      ]
    : [
        'Why is the correct answer right?',
        'Why is my selected option wrong?',
        'Summarize the core takeaway with sources',
      ];

  const currentContextKey = `${isOpen}-${mode}-${questionContext?.question || ''}`;
  if (isOpen && currentContextKey !== contextKey) {
    setContextKey(currentContextKey);
    const qText = questionContext?.question
      ? `"${questionContext.question}"`
      : 'the current question';

    const welcomeMessage = isSocratic
      ? {
          id: 'welcome-socratic',
          role: 'assistant',
          text: `I'm in Socratic Hint Mode for ${qText}. I won't spoil the final answer during your assessment, but I can guide your reasoning step by step.`,
          citations: [
            {
              source: 'Course Guide',
              page: 3,
              score: 0.92,
              snippet: 'Active recall works best when you test your mental model before checking the final answer.',
            },
          ],
        }
      : {
          id: 'welcome-citation',
          role: 'assistant',
          text: `Let's review ${qText} together. Ask why an option works, request a simpler analogy, or inspect the cited lecture notes below.`,
          citations: [
            {
              source: 'Lecture Notes',
              page: 4,
              score: 0.95,
              snippet: 'Core principles and definitions related to this assessment item will appear here once RAG indexing is connected.',
            },
          ],
        };

    setMessages([welcomeMessage]);
    setIsStreaming(false);
  }

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const buildMockReply = (promptText) => {
    const q = questionContext;
    const lower = promptText.toLowerCase();

    if (isSocratic) {
      if (lower.includes('eliminate')) {
        return {
          text: `Look closely at the wording of ${q?.question ? `"${q.question}"` : 'the prompt'}. Identify which option introduces an extreme or unrelated assumption, then compare the remaining choices against the core definition.`,
          citations: [
            {
              source: 'Study Strategy Notes',
              page: 2,
              score: 0.89,
              snippet: 'Compare each candidate option against the invariant constraint stated in the question stem.',
            },
          ],
        };
      }
      return {
        text: `Here is a gentle nudge: focus on the primary relationship described in Question ${q?.questionNo || ''}. Try restating what the question asks in your own words—which option directly satisfies that condition?`,
        citations: [
          {
            source: 'Concept Map',
            page: 4,
            score: 0.91,
            snippet: 'Direct answers remain locked during an active quiz to protect assessment integrity.',
          },
        ],
      };
    }

    const correctKey = q?.ans;
    const correctText = correctKey ? q?.options?.[`option_${correctKey}`] : null;
    const userKey = q?.userAnswer;
    const userText = userKey ? q?.options?.[`option_${userKey}`] : null;

    if (lower.includes('wrong') && userKey && userKey !== correctKey) {
      return {
        text: `You selected Option ${userKey}${userText ? ` ("${userText}")` : ''}, which misses the key condition in the prompt. Option ${correctKey}${correctText ? ` ("${correctText}")` : ''} is accurate because it aligns directly with the underlying concept.`,
        citations: [
          {
            source: 'Lecture Notes',
            page: 4,
            score: 0.96,
            snippet: `Contrasts common misconceptions around Option ${userKey} with the verified rule behind Option ${correctKey}.`,
          },
          {
            source: 'Reference Handout',
            page: 7,
            score: 0.88,
            snippet: 'Worked examples demonstrating why edge-case alternatives fail.',
          },
        ],
      };
    }

    return {
      text: correctKey
        ? `Option ${correctKey}${correctText ? ` ("${correctText}")` : ''} is the strongest choice here because it satisfies every requirement of Question ${q?.questionNo || ''}. Review the cited passages to reinforce the concept.`
        : `Think about the core rule tested in this question and verify how each option behaves under typical constraints.`,
      citations: [
        {
          source: 'Lecture Notes',
          page: 4,
          score: 0.94,
          snippet: 'Primary conceptual explanation indexed from uploaded study material.',
        },
      ],
    };
  };

  const sendMessage = (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isStreaming) return;

    const userMsg = {
      id: nextId('user'),
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setIsStreaming(true);

    setTimeout(() => {
      const reply = buildMockReply(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: nextId('assistant'),
          role: 'assistant',
          text: reply.text,
          citations: reply.citations,
        },
      ]);
      setIsStreaming(false);
    }, 650);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0F172A]/25 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="QNeX AI Tutor"
        className="relative z-10 flex h-full w-full max-w-[400px] flex-col border-l border-[#E2E8F0] bg-white shadow-[-12px_0_36px_-10px_rgba(15,23,42,0.14)]"
      >
        {/* Header */}
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#6366F1] text-white shadow-sm">
                <Bot className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">QNeX AI Tutor</h2>
                <span
                  className={`mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isSocratic
                      ? 'bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]'
                      : 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                  }`}
                >
                  {isSocratic ? <Lock className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                  {isSocratic ? 'Socratic Hint Mode' : 'Citation Review Mode'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#E2E8F0]/60 hover:text-[#0F172A]"
              aria-label="Close AI Tutor"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {isSocratic && (
            <p className="mt-2.5 rounded-lg border border-[#E0E7FF] bg-[#EEF2FF]/70 px-3 py-1.5 text-[11px] font-medium text-[#4338CA]">
              Guided Hint Mode — Direct answers locked during active test
            </p>
          )}

          {questionContext?.question && (
            <div className="mt-2.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Active Question {questionContext.questionNo ? `#${questionContext.questionNo}` : ''}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs font-medium text-[#334155]">
                {questionContext.question}
              </p>
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'rounded-br-sm bg-[#3B82F6] text-white shadow-sm'
                    : 'rounded-bl-sm border border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B]'
                }`}
              >
                {msg.text}
              </div>

              {msg.role === 'assistant' && msg.citations?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {msg.citations.map((cit, idx) => (
                    <CitationBadge
                      key={idx}
                      source={cit.source}
                      page={cit.page}
                      snippet={cit.snippet}
                      score={cit.score}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}

          {isStreaming && (
            <div className="flex items-start">
              <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#6366F1] [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#6366F1] [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#6366F1]" />
              </div>
            </div>
          )}
          <div ref={feedEndRef} />
        </div>

        {/* Quick prompts + Input bar */}
        <div className="border-t border-[#E2E8F0] bg-white p-4">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-[11px] font-semibold text-[#475569] transition-all hover:border-[#93C5FD] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-end gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-2 transition-all focus-within:border-[#3B82F6] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#3B82F6]/15"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 100)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={
                isSocratic
                  ? 'Ask for a hint or concept clue...'
                  : 'Ask about this question or citation...'
              }
              className="max-h-24 flex-1 resize-none bg-transparent px-1.5 py-1 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6] text-white shadow-sm transition-all hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
