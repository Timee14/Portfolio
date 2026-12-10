import { useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Bot,
  Cpu,
  ExternalLink,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  User,
} from 'lucide-react';
import {
  ApiClientError,
  answerWithLocalKarenFallback,
  karenApi,
  type KarenChatMessage,
  type KarenSourceReference,
} from '../../services/apiClient';
import { GlassPanel, HudPanel } from '../hud';

interface UiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: KarenSourceReference[];
  mode?: string;
  streaming?: boolean;
}

const SUGGESTED_QUESTIONS = [
  'How has Shreyansh used Redis?',
  'Tell me about his Enterprise RAG Knowledge Platform',
  'What did he build during his Backend Internship?',
  'What is his education, CGPA, and DSA background?',
] as const;

const INITIAL_ASSISTANT_MESSAGE: UiChatMessage = {
  id: 'karen-welcome',
  role: 'assistant',
  content:
    "Hello! I'm Shreyansh's portfolio assistant. Ask me about his engineering experience, technical skills or projects.",
  mode: 'ready',
};

/**
 * K.A.R.E.N. (Knowledge & Engineering Retrieval Neural Assistant)
 * Holographic Spider-OS RAG console streaming SSE responses from LangChain +
 * LangGraph + Pinecone + Redis via POST /api/v1/ai/chat with Stop Generation
 * support and offline verified FAQ fallback.
 */
export function KarenAssistantSection() {
  const [messages, setMessages] = useState<UiChatMessage[]>([INITIAL_ASSISTANT_MESSAGE]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeMode, setActiveMode] = useState<string>('langgraph-rag // ready');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [sessionId] = useState(() => `karen-${Date.now()}`);

  const abortRef = useRef<AbortController | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToLatest = () => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleStopGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setMessages((prev) =>
      prev.map((m) =>
        m.streaming
          ? {
              ...m,
              streaming: false,
              content: m.content
                ? `${m.content} [generation stopped]`
                : 'Generation stopped by operator.',
            }
          : m,
      ),
    );
  };

  const handleResetConversation = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setErrorBanner(null);
    setMessages([INITIAL_ASSISTANT_MESSAGE]);
    setActiveMode('langgraph-rag // reset');
  };

  const submitQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isStreaming) return;

    setErrorBanner(null);
    setInput('');

    const historyForApi: KarenChatMessage[] = messages
      .filter((m) => m.id !== 'karen-welcome' && !m.streaming && m.content.trim().length > 0)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg: UiChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
    };
    const assistantMsgId = `karen-${Date.now() + 1}`;
    const assistantPlaceholder: UiChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      sources: [],
      streaming: true,
    };

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setIsStreaming(true);
    setTimeout(scrollToLatest, 40);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await karenApi.streamChat({
        question,
        history: historyForApi,
        sessionId,
        signal: controller.signal,
        onMeta: (meta) => {
          setActiveMode(`${meta.mode}${meta.cached ? ' (redis cache)' : ''}`);
        },
        onSources: (sources) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsgId ? { ...m, sources } : m)),
          );
        },
        onToken: (token) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId ? { ...m, content: `${m.content}${token}` } : m,
            ),
          );
        },
        onDone: (done) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: done.answer,
                    sources: done.sources,
                    mode: done.mode,
                    streaming: false,
                  }
                : m,
            ),
          );
          setActiveMode(done.mode);
        },
      });
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }

      if (err instanceof ApiClientError && err.statusCode >= 400 && err.statusCode < 500) {
        setErrorBanner(err.message);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: err.message,
                  mode: err.code.toLowerCase(),
                  streaming: false,
                }
              : m,
          ),
        );
      } else {
        // Offline / network fallback to verified local FAQ knowledge base
        const fallback = answerWithLocalKarenFallback(question);
        setActiveMode('local-static-fallback');
        setErrorBanner('Backend AI gateway offline — serving verified local FAQ response.');
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: fallback.answer,
                  sources: fallback.sources,
                  mode: 'local-static-fallback',
                  streaming: false,
                }
              : m,
          ),
        );
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuestion(input);
  };

  return (
    <section
      id="karen-ai"
      aria-labelledby="karen-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <HudPanel
        title="K.A.R.E.N. // Intelligent Suit Assistant"
        code="AI-RAG-08"
        statusText={isStreaming ? 'STREAMING SSE' : 'SUIT LINK ONLINE'}
        accent="cyan"
      >
        <div className="space-y-5">
          {/* Top Identity & Pipeline Telemetry Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-holo-cyan/20 pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-holo-cyan/50 bg-holo-cyan/10 text-holo-cyan shadow-[0_0_16px_rgba(0,217,255,0.22)]">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2
                    id="karen-heading"
                    className="font-comic text-2xl tracking-wider uppercase text-ink-primary"
                  >
                    K.A.R.E.N.
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-holo-cyan/40 bg-holo-cyan/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-holo-cyan">
                    <span className="h-1.5 w-1.5 rounded-full bg-holo-cyan animate-pulse" />
                    INTELLIGENT SUIT ASSISTANT
                  </span>
                </div>
                <p className="font-mono text-[11px] text-ink-secondary">
                  LangChain + LangGraph RAG • Pinecone Vector Store • Redis Scoped Cache • Grounded in Approved Public Docs
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                data-testid="karen-mode-badge"
                className="inline-flex items-center gap-1.5 rounded-sm border border-electric-blue/35 bg-void/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-holo-cyan"
              >
                <Cpu className="h-3 w-3" />
                {activeMode}
              </span>

              <button
                type="button"
                onClick={handleResetConversation}
                className="inline-flex items-center gap-1 rounded-sm border border-white/15 bg-void/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-ink-secondary hover:border-holo-cyan hover:text-holo-cyan transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                Clear Thread
              </button>
            </div>
          </div>

          {/* Error / Fallback Banner */}
          {errorBanner && (
            <div
              role="status"
              data-testid="karen-error-banner"
              className="flex items-center justify-between gap-2 rounded-sm border border-comic-yellow/45 bg-comic-yellow/10 px-3 py-2 font-mono text-xs text-comic-yellow"
            >
              <span className="inline-flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {errorBanner}
              </span>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="text-[10px] uppercase underline hover:text-ink-primary"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Conversation Transcript */}
          <GlassPanel className="max-h-[380px] overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  data-testid={isUser ? 'karen-user-msg' : 'karen-assistant-msg'}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-holo-cyan/40 bg-holo-cyan/10 text-holo-cyan">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-3xl rounded-sm border px-3.5 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? 'border-electric-blue/50 bg-electric-blue/15 text-ink-primary'
                        : 'border-holo-cyan/30 bg-void/85 text-ink-primary'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                      <span>{isUser ? 'VISITOR' : 'K.A.R.E.N.'}</span>
                      {msg.streaming && (
                        <span className="inline-flex items-center gap-1 text-holo-cyan">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          TRANSMITTING
                        </span>
                      )}
                    </div>

                    <div className="whitespace-pre-line font-sans text-sm text-ink-primary">
                      {msg.content || (msg.streaming ? 'Retrieving verified context...' : '')}
                    </div>

                    {/* Grounded Source References */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div
                        data-testid="karen-sources"
                        className="mt-3 border-t border-white/10 pt-2"
                      >
                        <div className="mb-1.5 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-comic-yellow">
                          <ShieldCheck className="h-3 w-3" />
                          Verified Sources
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.map((src) => {
                            const isExternal = src.url.startsWith('http');
                            return (
                              <a
                                key={`${msg.id}-${src.id}`}
                                href={src.url || '#secret-identity'}
                                target={isExternal ? '_blank' : undefined}
                                rel={isExternal ? 'noopener noreferrer' : undefined}
                                className="inline-flex items-center gap-1 rounded-sm border border-holo-cyan/30 bg-hud px-2 py-0.5 font-mono text-[10px] text-holo-cyan hover:border-holo-cyan transition-colors"
                              >
                                <span>{src.title}</span>
                                {isExternal && <ExternalLink className="h-2.5 w-2.5" />}
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-electric-blue/50 bg-electric-blue/20 text-electric-blue">
                      <User className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={threadEndRef} />
          </GlassPanel>

          {/* Suggested Questions */}
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-widest text-ink-secondary">
              Quick Holographic Prompts
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => void submitQuestion(q)}
                  className="rounded-sm border border-white/15 bg-void/80 px-2.5 py-1 font-mono text-[11px] text-ink-secondary hover:border-holo-cyan hover:text-holo-cyan disabled:opacity-50 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input & SSE Controls */}
          <form onSubmit={handleFormSubmit} className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="karen-chat-input" className="sr-only">
              Ask KAREN anything about Shreyansh Gupta&apos;s profile
            </label>
            <input
              id="karen-chat-input"
              data-testid="karen-chat-input"
              type="text"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask KAREN anything about my profile..."
              className="flex-1 rounded-sm border border-holo-cyan/35 bg-void/90 px-3.5 py-2.5 font-sans text-sm text-ink-primary placeholder:text-ink-secondary/70 focus:border-holo-cyan focus:outline-none"
            />

            <div className="flex items-center gap-2">
              {isStreaming ? (
                <button
                  type="button"
                  data-testid="karen-stop-btn"
                  onClick={handleStopGeneration}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-sm border border-spider-red bg-spider-red/20 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-spider-red hover:bg-spider-red/30 transition-colors"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop
                </button>
              ) : (
                <button
                  type="submit"
                  data-testid="karen-send-btn"
                  disabled={input.trim().length < 2}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-sm border border-holo-cyan/60 bg-holo-cyan/15 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-holo-cyan hover:bg-holo-cyan/25 disabled:opacity-45 transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                  Ask K.A.R.E.N.
                </button>
              )}
            </div>
          </form>

          <p className="font-mono text-[10px] text-ink-secondary">
            Responses are grounded in Shreyansh Gupta&apos;s approved resume &amp; project dossiers. Private phone numbers and internal keys are masked.
          </p>
        </div>
      </HudPanel>
    </section>
  );
}
