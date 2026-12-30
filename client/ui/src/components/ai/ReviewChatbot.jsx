import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  FileText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { Badge } from '../ui';

const QUICK_PROMPTS = [
  'Why is the correct answer right?',
  'Why was my choice wrong?',
  'Explain the core concept simply',
  'Give a real-world example',
];

/**
 * Demo RAG + LLM reply generator so you can test the UI immediately.
 * Replace the body of `fetchChatbotReply` with your real Node.js / RAG API call.
 */
async function fetchChatbotReply({ query, testId, activeQuestion }) {
  // ---------------------------------------------------------------------------
  // BACKEND INTEGRATION HOOK (uncomment & adjust URL when your endpoint is ready)
  // ---------------------------------------------------------------------------
  // const response = await axios.post(
  //   'http://localhost:8080/api/review-chat',
  //   {
  //     query,
  //     test_id: testId,
  //     questionNo: activeQuestion?.questionNo ?? null,
  //     question: activeQuestion?.question ?? null,
  //     userAnswer: activeQuestion?.userAnswer ?? null,
  //     correctAnswer: activeQuestion?.ans ?? null,
  //   },
  //   { withCredentials: true }
  // );
  // return {
  //   text: response.data.answer,
  //   retrievedChunks: response.data.context || [],
  // };
  // ---------------------------------------------------------------------------

  // Simulated network + RAG retrieval delay for demo mode
  await new Promise((resolve) => setTimeout(resolve, 900));

  const qLabel = activeQuestion ? `Question ${activeQuestion.questionNo}` : `Quiz ${testId || ''}`;
  const correctKey = activeQuestion?.ans;
  const correctText = correctKey ? activeQuestion?.options?.[`option_${correctKey}`] : null;
  const userKey = activeQuestion?.userAnswer;
  const lower = query.toLowerCase();

  let text = `Here is a demo RAG explanation for ${qLabel}: `;
  if (lower.includes('wrong') && userKey && correctKey && userKey !== correctKey) {
    text += `You selected Option ${userKey}, which misses a key constraint in the prompt. Option ${correctKey}${correctText ? ` ("${correctText}")` : ''} directly satisfies the condition retrieved from your source material.`;
  } else if (correctKey) {
    text += `Option ${correctKey}${correctText ? ` ("${correctText}")` : ''} is correct because it aligns with the primary definition in the retrieved context.`;
  } else {
    text += `Once connected to your RAG endpoint, only the top relevant chunks for "${query}" will be retrieved and passed to the LLM.`;
  }

  return {
    text,
    retrievedChunks: [
      {
        page: activeQuestion?.questionNo || 1,
        score: 0.91,
        snippet: activeQuestion?.question
          ? `Demo retrieved chunk relevant to: "${activeQuestion.question.slice(0, 95)}..."`
          : `Demo retrieved chunk for Test ID ${testId || 'QNX'} matching "${query}".`,
      },
    ],
  };
}

export function ReviewChatbot({
  isOpen,
  onToggle,
  onClose,
  testId = '',
  testTitle = '',
  activeQuestion = null,
  onClearQuestion,
}) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [expandedChunks, setExpandedChunks] = useState({});
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi! I'm your QNeX Review Assistant. Ask me anything about ${testTitle || 'this assessment'} or click "Ask AI" on any question card to focus on it.`,
      retrievedChunks: [],
    },
  ]);

  const feedEndRef = useRef(null);
  const inputRef = useRef(null);
  const msgIdRef = useRef(1);

  // Auto-scroll to latest message
  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  // Focus input when opened & close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const sendMessage = async (rawText) => {
    const query = (rawText ?? input).trim();
    if (!query || isTyping) return;

    const userMsgId = `u-${msgIdRef.current++}`;
    setMessages((curr) => [
      ...curr,
      {
        id: userMsgId,
        role: 'user',
        text: query,
        questionNo: activeQuestion?.questionNo ?? null,
      },
    ]);
    setInput('');
    setIsTyping(true);

    try {
      const reply = await fetchChatbotReply({
        query,
        testId,
        activeQuestion,
      });

      const botMsgId = `a-${msgIdRef.current++}`;
      setMessages((curr) => [
        ...curr,
        {
          id: botMsgId,
          role: 'assistant',
          text: reply.text,
          retrievedChunks: reply.retrievedChunks || [],
        },
      ]);
    } catch (err) {
      console.error('Review Chatbot Error:', err);
      const errMsgId = `e-${msgIdRef.current++}`;
      setMessages((curr) => [
        ...curr,
        {
          id: errMsgId,
          role: 'assistant',
          text: 'Unable to reach the AI assistant right now. Please try again.',
          retrievedChunks: [],
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const resetChat = () => {
    setExpandedChunks({});
    setMessages([
      {
        id: `welcome-${msgIdRef.current++}`,
        role: 'assistant',
        text: `Conversation cleared. Ask a new question about ${testTitle || 'this assessment'}!`,
        retrievedChunks: [],
      },
    ]);
  };

  const toggleChunks = (msgId) => {
    setExpandedChunks((curr) => ({ ...curr, [msgId]: !curr[msgId] }));
  };

  return (
    <>
      {/* Floating Animated Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={onToggle}
          aria-label="Open QNeX Review Chatbot"
          className="qnex-card-enter group fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#4F46E5] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_32px_-8px_rgba(79,70,229,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4338CA] hover:shadow-[0_18px_38px_-8px_rgba(79,70,229,0.65)] active:scale-[0.98]"
        >
          <span className="relative flex h-5 w-5 items-center justify-center">
            <Bot className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#38BDF8] ring-2 ring-[#4F46E5]"
            />
          </span>
          <span>Ask QNeX AI</span>
        </button>
      )}

      {/* Animated Floating Chatbot Panel */}
      {isOpen && (
        <section
          aria-label="QNeX Review AI Chatbot"
          className="qnex-modal-enter fixed bottom-4 right-4 z-50 flex h-[560px] max-h-[82vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white/95 shadow-[0_24px_60px_-18px_rgba(15,23,42,0.28)] backdrop-blur-xl sm:bottom-6 sm:right-6 sm:w-[420px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5] ring-1 ring-[#C7D2FE]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-bold text-[#0F172A]">
                    QNeX Review Assistant
                  </h2>
                  <Badge tone="sky" className="text-[10px]">
                    Demo
                  </Badge>
                </div>
                <p className="truncate text-[11px] text-[#64748B]">
                  RAG-grounded Q&A for your test review
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                title="Close chatbot"
                aria-label="Close chatbot"
                className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Active Question Context Pill */}
          {activeQuestion && (
            <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#EEF2FF]/70 px-4 py-2 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <Badge tone="primary" className="shrink-0 font-mono text-[10px]">
                  Q{activeQuestion.questionNo}
                </Badge>
                <span className="truncate font-medium text-[#334155]">
                  {activeQuestion.question}
                </span>
              </div>
              {onClearQuestion && (
                <button
                  type="button"
                  onClick={onClearQuestion}
                  aria-label="Clear focused question"
                  className="shrink-0 rounded-md p-0.5 text-[#64748B] hover:bg-white hover:text-[#0F172A]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Message Feed */}
          <div className="flex-1 space-y-3.5 overflow-y-auto bg-[#F8FAFC] p-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const hasChunks = Array.isArray(msg.retrievedChunks) && msg.retrievedChunks.length > 0;
              const isExpanded = Boolean(expandedChunks[msg.id]);

              return (
                <div
                  key={msg.id}
                  className={`qnex-card-enter flex flex-col ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                      isUser
                        ? 'rounded-br-sm bg-[#4F46E5] text-white'
                        : 'rounded-bl-sm border border-[#E2E8F0] bg-white text-[#1E293B]'
                    }`}
                  >
                    {isUser && msg.questionNo && (
                      <span className="mb-1 inline-block rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                        Re: Q{msg.questionNo}
                      </span>
                    )}
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* Expandable Retrieved RAG Context Chunks */}
                    {!isUser && hasChunks && (
                      <div className="mt-2.5 border-t border-[#F1F5F9] pt-2">
                        <button
                          type="button"
                          onClick={() => toggleChunks(msg.id)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4F46E5] transition-colors hover:text-[#4338CA]"
                        >
                          <FileText className="h-3 w-3" aria-hidden="true" />
                          <span>
                            Retrieved Context ({msg.retrievedChunks.length})
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="mt-2 space-y-1.5">
                            {msg.retrievedChunks.map((chunk, idx) => (
                              <div
                                key={idx}
                                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-[11px] text-[#475569]"
                              >
                                <div className="mb-1 flex items-center justify-between">
                                  <span className="font-mono font-semibold text-[#0F172A]">
                                    Page {chunk.page ?? '—'}
                                  </span>
                                  {chunk.score !== undefined && (
                                    <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#4F46E5]">
                                      {Math.round(chunk.score * 100)}% match
                                    </span>
                                  )}
                                </div>
                                <p className="leading-relaxed">{chunk.snippet}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Animated Typing Indicator */}
            {isTyping && (
              <div className="qnex-card-enter flex items-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4F46E5] [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4F46E5] [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4F46E5]" />
                </div>
              </div>
            )}

            <div ref={feedEndRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[#F1F5F9] bg-white px-3.5 py-2">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isTyping}
                onClick={() => sendMessage(chip)}
                className="shrink-0 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#475569] transition-colors hover:border-[#C7D2FE] hover:bg-[#EEF2FF] hover:text-[#4F46E5] disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                activeQuestion
                  ? `Ask about Question ${activeQuestion.questionNo}...`
                  : 'Ask a question about this test...'
              }
              className="qnex-input flex-1 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-xs transition-all hover:bg-[#4338CA] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
