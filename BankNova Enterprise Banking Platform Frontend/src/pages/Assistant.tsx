import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Landmark,
  Loader2,
  MessageSquarePlus,
  Mic,
  MicOff,
  RefreshCw,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
  Wallet,
} from "lucide-react";
import { aiApi } from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import type { AiCitation } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { APPLE_EASE } from "@/lib/animations";
import { cn } from "@/lib/utils";

type Feedback = "up" | "down" | null;

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult:
    | ((e: {
        results: ArrayLike<
          ArrayLike<{ transcript: string }> & { isFinal: boolean }
        >;
      }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  grounded?: boolean;
  citations?: AiCitation[];
  /** User prompt that produced this assistant reply (for regenerate). */
  prompt?: string;
  feedback?: Feedback;
};

const SUGGESTIONS = [
  {
    icon: Wallet,
    category: "Accounts & Fees",
    text: "What are BankNova savings account fees?",
  },
  {
    icon: Landmark,
    category: "Transfers",
    text: "What is the daily transfer limit?",
  },
  {
    icon: BookOpen,
    category: "Loans",
    text: "How do personal loans work here?",
  },
  {
    icon: Shield,
    category: "Security",
    text: "What should I do if I suspect fraud?",
  },
];

const QUICK_TOPICS = [
  {
    label: "Account types & eligibility",
    prompt: "Tell me about BankNova account types",
    icon: Wallet,
  },
  {
    label: "Fee schedule & charges",
    prompt: "Tell me about the BankNova fee schedule",
    icon: FileText,
  },
  {
    label: "Daily transfer limits",
    prompt: "Tell me about transfer limits",
    icon: Landmark,
  },
  {
    label: "KYC & account security",
    prompt: "Tell me about KYC & security policies",
    icon: ShieldCheck,
  },
  {
    label: "Personal loan FAQ",
    prompt: "Tell me about personal loan eligibility and interest rates",
    icon: BookOpen,
  },
];

function formatMessageTime(ts: number) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(ts));
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: "welcome",
    role: "assistant",
    content:
      "Hello! I'm **BankNova Concierge**, your policy-grounded banking assistant. Ask me anything about account types, fee schedules, daily transfer limits, personal loans, or KYC & fraud security.",
    grounded: true,
    createdAt: Date.now(),
  };
}

/** Lightweight safe formatter for **bold**, bullet lists, and paragraphs. */
function renderFormattedText(text: string): ReactNode {
  const lines = text.split("\n");
  const elements: ReactNode[] = [];
  let listItems: string[] = [];

  const renderInline = (line: string, keyPrefix: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong
            key={`${keyPrefix}-b-${idx}`}
            className="font-semibold text-[#1D1D1F]"
          >
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={`${keyPrefix}-t-${idx}`}>{part}</span>;
    });
  };

  const flushList = (keyIdx: number) => {
    if (listItems.length === 0) return;
    elements.push(
      <ul key={`ul-${keyIdx}`} className="my-2.5 space-y-1.5 pl-4">
        {listItems.map((item, idx) => (
          <li
            key={`li-${keyIdx}-${idx}`}
            className="relative pl-1.5 text-[#1D1D1F]/80 before:absolute before:-left-3 before:top-2 before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#0071E3]/70"
          >
            {renderInline(item, `li-${keyIdx}-${idx}`)}
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    const bulletMatch = trimmed.match(/^(?:[-•*]|\d+\.)\s+(.+)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
      return;
    }
    flushList(idx);
    if (!trimmed) {
      return;
    }
    elements.push(
      <p
        key={`p-${idx}`}
        className="leading-relaxed text-[#1D1D1F]/85 [&:not(:first-child)]:mt-2.5"
      >
        {renderInline(rawLine, `p-${idx}`)}
      </p>,
    );
  });

  flushList(lines.length);
  return elements;
}

export default function AssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage(),
  ]);
  const [question, setQuestion] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speakOn, setSpeakOn] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copyResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speakRef = useRef(speakOn);
  speakRef.current = speakOn;

  const isStarterState = messages.length === 1 && messages[0].id === "welcome";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    return () => {
      if (copyResetRef.current) clearTimeout(copyResetRef.current);
      recognitionRef.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function speakAnswer(text: string) {
    if (
      !speakRef.current ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      text.replace(/\*\*/g, "").trim(),
    );
    utterance.lang = "en-IN";
    window.speechSynthesis.speak(utterance);
  }

  function toggleVoiceInput() {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError("Voice input is not supported in this browser.");
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const r = new Ctor();
    r.lang = "en-IN";
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      const transcript = last?.[0]?.transcript;
      if (transcript) void ask(transcript);
    };
    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
    recognitionRef.current = r;
    setError("");
    setListening(true);
    try {
      r.start();
    } catch {
      setListening(false);
    }
  }

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [question]);

  function startNewChat() {
    if (busy) return;
    setConversationId(undefined);
    setError("");
    setQuestion("");
    setMessages([createWelcomeMessage()]);
  }

  async function ask(text: string, options?: { replaceMessageId?: string }) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    setError("");
    setBusy(true);
    setQuestion("");

    const replaceId = options?.replaceMessageId;
    if (!replaceId) {
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: "user",
          content: trimmed,
          createdAt: Date.now(),
        },
      ]);
    } else {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === replaceId
            ? {
                ...m,
                content: "",
                citations: [],
                grounded: undefined,
                feedback: null,
                createdAt: Date.now(),
              }
            : m,
        ),
      );
    }

    try {
      const res = await aiApi.chat({
        question: trimmed,
        conversationId,
      });
      if (!res.success || !res.data) {
        throw new Error(res.message || "AI request failed");
      }
      setConversationId(res.data.conversationId);

      const assistantPayload: Omit<ChatMessage, "id"> = {
        role: "assistant",
        content: res.data.answer,
        grounded: res.data.grounded,
        citations: res.data.citations ?? [],
        createdAt: Date.now(),
        prompt: trimmed,
        feedback: null,
      };

      if (replaceId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === replaceId ? { ...m, ...assistantPayload } : m,
          ),
        );
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, ...assistantPayload },
        ]);
      }
      speakAnswer(res.data.answer);
    } catch (err) {
      setError(getErrorMessage(err));
      const failPayload: Omit<ChatMessage, "id"> = {
        role: "assistant",
        content:
          "I couldn't reach the BankNova AI service right now. Please ensure `ai-assistant-service` is running and try again.",
        grounded: false,
        createdAt: Date.now(),
        prompt: trimmed,
        feedback: null,
      };
      if (replaceId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === replaceId ? { ...m, ...failPayload } : m,
          ),
        );
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `e-${Date.now()}`, ...failPayload },
        ]);
      }
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(question);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void ask(question);
    }
  }

  async function copyMessage(message: ChatMessage) {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      if (copyResetRef.current) clearTimeout(copyResetRef.current);
      copyResetRef.current = setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError("Couldn't copy to clipboard.");
    }
  }

  function setFeedback(messageId: string, value: Feedback) {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, feedback: m.feedback === value ? null : value }
          : m,
      ),
    );
  }

  function regenerate(message: ChatMessage) {
    if (!message.prompt || busy) return;
    void ask(message.prompt, { replaceMessageId: message.id });
  }

  return (
    <div className="apple-bg-workspace flex h-[calc(100vh-4rem)] flex-col overflow-hidden">
      <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 gap-5 overflow-hidden px-4 py-4 sm:px-6 lg:grid-cols-[290px_1fr] lg:px-8">
        {/* Left Sidebar */}
        <aside className="hidden min-h-0 flex-col overflow-hidden rounded-[26px] border border-black/[0.06] bg-white shadow-card lg:flex">
          <div className="bank-card-navy p-5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/12 backdrop-blur-xl">
                <Sparkles className="h-5 w-5 text-[#64B5F6]" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold tracking-[-0.02em] leading-tight">
                  BankNova Concierge
                </h2>
                <p className="mt-1 flex items-center gap-2 text-xs text-white/65">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  RAG Policy Engine Online
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={startNewChat}
              disabled={busy || isStarterState}
              className="mt-4 w-full justify-center border-white/15 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <MessageSquarePlus className="h-4 w-4" />
              New Conversation
            </Button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <p className="mb-2.5 px-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#86868B]">
              Policy Knowledge Topics
            </p>
            <ul className="space-y-1">
              {QUICK_TOPICS.map((topic) => (
                <li key={topic.label}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void ask(topic.prompt)}
                    className="group flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-[13px] font-medium text-[#6E6E73] transition-all duration-200 hover:bg-[#F5F5F7] hover:text-[#1D1D1F] disabled:opacity-50"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#F5F5F7] text-[#6E6E73] transition group-hover:bg-white group-hover:text-[#0071E3] group-hover:shadow-xs">
                      <topic.icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">{topic.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-black/[0.06] bg-[#FBFBFD] p-4">
            <div className="flex items-start gap-2.5 rounded-2xl border border-black/[0.06] bg-white p-3.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div className="text-xs leading-relaxed text-[#6E6E73]">
                <p className="font-semibold text-[#1D1D1F]">
                  Document-Grounded AI
                </p>
                <p className="mt-0.5">
                  Answers cite verified BankNova policy docs. Live account
                  balances are never exposed to the model.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Chat Workspace */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-[26px] border border-black/[0.06] bg-white shadow-card">
          {/* Frosted Chat Header */}
          <div className="apple-glass flex shrink-0 items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="ai-glow-ring flex h-10 w-10 items-center justify-center rounded-2xl text-[#0071E3]">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-base font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-lg">
                    AI Banking Concierge
                  </h1>
                  <Badge variant="success" className="hidden sm:inline-flex">
                    <CheckCircle2 className="h-3 w-3" />
                    Policy RAG
                  </Badge>
                </div>
                <p className="text-xs text-[#6E6E73]">
                  {user
                    ? `Personal advisor for ${user.fullName}`
                    : "Verified fee schedules, limits, loans & KYC"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSpeakOn((v) => {
                    if (
                      v &&
                      typeof window !== "undefined" &&
                      "speechSynthesis" in window
                    ) {
                      window.speechSynthesis.cancel();
                    }
                    return !v;
                  });
                }}
                aria-pressed={speakOn}
                title={speakOn ? "Mute voice replies" : "Read replies aloud"}
                className={cn(
                  speakOn &&
                    "border-[#0071E3]/30 bg-[#EBF4FF] text-[#0051A8]",
                )}
              >
                {speakOn ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span className="hidden md:inline">
                  {speakOn ? "Voice on" : "Read aloud"}
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={startNewChat}
                disabled={busy || isStarterState}
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New chat</span>
              </Button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="apple-bg-chat min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6">
            <div className="mx-auto max-w-3xl space-y-5">
              {/* Starter Suggestion Grid */}
              {isStarterState && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: APPLE_EASE }}
                  className="mb-6 rounded-[24px] border border-black/[0.06] bg-white p-5 shadow-xs sm:p-6"
                >
                  <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0071E3]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Popular Banking Questions
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s.text}
                        type="button"
                        disabled={busy}
                        onClick={() => void ask(s.text)}
                        className="group flex items-start gap-3 rounded-2xl border border-black/[0.06] bg-[#F5F5F7]/70 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0071E3]/25 hover:bg-white hover:shadow-card disabled:opacity-50"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0071E3] shadow-xs transition-colors group-hover:bg-[#0071E3] group-hover:text-white">
                          <s.icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
                            {s.category}
                          </p>
                          <p className="mt-0.5 text-sm font-medium text-[#1D1D1F]">
                            {s.text}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              <AnimatePresence initial={false}>
                {messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: APPLE_EASE }}
                    className={cn(
                      "flex gap-3",
                      m.role === "user" ? "justify-end" : "justify-start",
                    )}
                  >
                    {m.role === "assistant" && (
                      <div className="mt-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1D1D1F] text-white shadow-xs sm:flex">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}

                    <div
                      className={cn(
                        "flex flex-col",
                        m.role === "user"
                          ? "max-w-[85%] items-end sm:max-w-[75%]"
                          : "w-full max-w-[95%] items-start sm:max-w-[88%]",
                      )}
                    >
                      <div
                        className={cn(
                          "w-full rounded-[22px] px-5 py-4 text-sm",
                          m.role === "user"
                            ? "rounded-br-md bg-gradient-to-br from-[#0071E3] to-[#0051A8] text-white shadow-sm"
                            : "rounded-tl-md border border-black/[0.06] bg-white text-[#1D1D1F] shadow-xs",
                        )}
                      >
                        {m.role === "assistant" && (
                          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.05] pb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-display text-xs font-semibold text-[#1D1D1F]">
                                BankNova Concierge
                              </span>
                              {m.grounded === true && m.id !== "welcome" && (
                                <Badge
                                  variant="success"
                                  className="px-2 py-0 text-[10px]"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  Policy Verified
                                </Badge>
                              )}
                              {m.grounded === false && (
                                <Badge
                                  variant="warning"
                                  className="px-2 py-0 text-[10px]"
                                >
                                  <AlertCircle className="h-3 w-3" />
                                  Ungrounded
                                </Badge>
                              )}
                            </div>
                            <span className="text-[11px] tabular-nums text-[#86868B]">
                              {formatMessageTime(m.createdAt)}
                            </span>
                          </div>
                        )}

                        {m.content ? (
                          m.role === "user" ? (
                            <p className="whitespace-pre-wrap leading-relaxed">
                              {m.content}
                            </p>
                          ) : (
                            <div>{renderFormattedText(m.content)}</div>
                          )
                        ) : (
                          <div className="flex items-center gap-2 py-1 text-[#6E6E73]">
                            <Loader2 className="h-4 w-4 animate-spin text-[#0071E3]" />
                            Regenerating policy-grounded response…
                          </div>
                        )}

                        {/* RAG Citations */}
                        {!!m.citations?.length && (
                          <div className="mt-4 border-t border-black/[0.06] pt-3.5">
                            <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
                              <BookOpen className="h-3.5 w-3.5 text-[#0071E3]" />
                              Policy Citations ({m.citations.length})
                            </p>
                            <div className="grid gap-2">
                              {m.citations.map((c, idx) => (
                                <div
                                  key={`${c.sourceId}-${idx}`}
                                  className="rounded-2xl border border-black/[0.06] border-l-2 border-l-[#0071E3] bg-[#F5F5F7]/75 px-3.5 py-2.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs font-semibold text-[#0051A8]">
                                      [{idx + 1}] {c.title}
                                    </p>
                                    <span className="font-mono text-[10px] text-[#86868B]">
                                      {c.sourceId}
                                    </span>
                                  </div>
                                  <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#6E6E73]">
                                    “{c.excerpt}”
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {m.role === "user" && (
                          <p className="mt-1.5 text-right text-[11px] tabular-nums text-white/70">
                            {formatMessageTime(m.createdAt)}
                          </p>
                        )}
                      </div>

                      {/* Assistant Action Bar */}
                      {m.role === "assistant" &&
                        m.id !== "welcome" &&
                        m.content && (
                          <div className="mt-1.5 flex items-center gap-1 px-1">
                            <ActionIconButton
                              label={
                                copiedId === m.id ? "Copied" : "Copy response"
                              }
                              onClick={() => void copyMessage(m)}
                              disabled={busy}
                            >
                              {copiedId === m.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </ActionIconButton>
                            <ActionIconButton
                              label="Helpful"
                              onClick={() => setFeedback(m.id, "up")}
                              disabled={busy}
                              active={m.feedback === "up"}
                              activeClassName="bg-emerald-500/10 text-emerald-700"
                            >
                              <ThumbsUp
                                className={cn(
                                  "h-3.5 w-3.5",
                                  m.feedback === "up" && "fill-current",
                                )}
                              />
                            </ActionIconButton>
                            <ActionIconButton
                              label="Not helpful"
                              onClick={() => setFeedback(m.id, "down")}
                              disabled={busy}
                              active={m.feedback === "down"}
                              activeClassName="bg-rose-500/10 text-rose-700"
                            >
                              <ThumbsDown
                                className={cn(
                                  "h-3.5 w-3.5",
                                  m.feedback === "down" && "fill-current",
                                )}
                              />
                            </ActionIconButton>
                            <ActionIconButton
                              label="Regenerate response"
                              onClick={() => regenerate(m)}
                              disabled={busy || !m.prompt}
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                            </ActionIconButton>
                          </div>
                        )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Thinking / Retrieval indicator */}
              {busy &&
                !messages.some((m) => m.role === "assistant" && !m.content) && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: APPLE_EASE }}
                    className="flex items-start gap-3"
                  >
                    <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1D1D1F] text-white sm:flex">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="inline-flex items-center gap-3 rounded-[20px] rounded-tl-md border border-black/[0.06] bg-white px-4 py-3 shadow-xs">
                      <div className="flex items-center gap-1">
                        {[0, 0.15, 0.3].map((delay) => (
                          <motion.span
                            key={delay}
                            animate={{
                              y: [0, -4, 0],
                              opacity: [0.35, 1, 0.35],
                            }}
                            transition={{
                              duration: 0.9,
                              repeat: Infinity,
                              delay,
                              ease: "easeInOut",
                            }}
                            className="h-1.5 w-1.5 rounded-full bg-[#0071E3]"
                          />
                        ))}
                      </div>
                      <span className="text-xs font-medium text-[#6E6E73]">
                        Searching BankNova policy documents…
                      </span>
                    </div>
                  </motion.div>
                )}

              <div ref={bottomRef} />
            </div>
          </div>

          {/* Quick prompt pills */}
          {!isStarterState && (
            <div className="flex shrink-0 gap-2 overflow-x-auto border-t border-black/[0.05] bg-white px-4 py-2.5 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.text}
                  type="button"
                  disabled={busy}
                  onClick={() => void ask(s.text)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/[0.07] bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#6E6E73] transition hover:border-[#0071E3]/25 hover:bg-[#EBF4FF] hover:text-[#0051A8] disabled:opacity-50"
                >
                  <s.icon className="h-3 w-3 text-[#0071E3]" />
                  {s.text}
                </button>
              ))}
            </div>
          )}

          {/* Error banner */}
          {error && (
            <div
              className="mx-4 mt-2 flex shrink-0 items-center gap-2 rounded-2xl border border-rose-500/20 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 sm:mx-6"
              role="alert"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Floating Apple-Style Composer Bar */}
          <div className="shrink-0 border-t border-black/[0.06] bg-white p-3.5 sm:p-4">
            <form
              onSubmit={onSubmit}
              className="mx-auto flex max-w-3xl items-end gap-2 rounded-[26px] border border-black/[0.09] bg-[#F5F5F7]/80 p-2 transition-all duration-200 focus-within:border-[#0071E3]/50 focus-within:bg-white focus-within:shadow-card focus-within:ring-4 focus-within:ring-[#0071E3]/10"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                disabled={busy}
                aria-pressed={listening}
                title={listening ? "Stop listening" : "Speak your question"}
                aria-label={
                  listening ? "Stop listening" : "Speak your question"
                }
                className={cn(
                  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition disabled:opacity-40",
                  listening
                    ? "animate-pulse bg-rose-600 text-white shadow-sm"
                    : "text-[#6E6E73] hover:bg-black/[0.05] hover:text-[#1D1D1F]",
                )}
              >
                {listening ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
              <textarea
                ref={textareaRef}
                rows={1}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={
                  listening
                    ? "Listening… speak your banking question"
                    : "Ask about savings fees, transfer limits, personal loans, or KYC…"
                }
                disabled={busy}
                className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none disabled:opacity-60"
              />
              <Button
                type="submit"
                size="sm"
                disabled={busy || !question.trim()}
                className="h-10 shrink-0 px-5"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">Send</span>
              </Button>
            </form>
            <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-[#86868B]">
              Press{" "}
              <kbd className="rounded-md border border-black/[0.08] bg-[#F5F5F7] px-1.5 py-0.5 font-mono text-[10px] text-[#1D1D1F]">
                Enter
              </kbd>{" "}
              to send · Responses are grounded in official BankNova policy
              documents.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function ActionIconButton({
  children,
  label,
  onClick,
  disabled,
  active,
  activeClassName,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  activeClassName?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-full text-[#86868B] transition hover:bg-black/[0.05] hover:text-[#1D1D1F] disabled:pointer-events-none disabled:opacity-40",
        active && activeClassName,
      )}
    >
      {children}
    </button>
  );
}
