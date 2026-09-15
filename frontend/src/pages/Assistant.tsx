import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Bot,
  BookOpen,
  Landmark,
  Loader2,
  MessageSquare,
  Send,
  Shield,
  Sparkles,
  Wallet,
} from "lucide-react";
import { aiApi } from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import type { AiCitation } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import Footer from "@/pages/Footer";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  grounded?: boolean;
  citations?: AiCitation[];
};

const SUGGESTIONS = [
  {
    icon: Wallet,
    text: "What are BankNova savings account fees?",
  },
  {
    icon: Landmark,
    text: "What is the daily transfer limit?",
  },
  {
    icon: BookOpen,
    text: "How do personal loans work here?",
  },
  {
    icon: Shield,
    text: "What should I do if I suspect fraud?",
  },
];

const QUICK_TOPICS = [
  "Account types",
  "Fee schedule",
  "Transfer limits",
  "KYC & security",
  "Loan FAQ",
];

export default function AssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi — I'm BankNova Concierge. Ask about fees, accounts, transfers, loans, or security. Answers are grounded in BankNova policy documents (RAG).",
      grounded: true,
    },
  ]);
  const [question, setQuestion] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    setError("");
    setBusy(true);
    setQuestion("");
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: trimmed },
    ]);

    try {
      const res = await aiApi.chat({
        question: trimmed,
        conversationId,
      });
      if (!res.success || !res.data) {
        throw new Error(res.message || "AI request failed");
      }
      setConversationId(res.data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.data!.answer,
          grounded: res.data!.grounded,
          citations: res.data!.citations ?? [],
        },
      ]);
    } catch (err) {
      setError(getErrorMessage(err));
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content:
            "Sorry — I couldn't reach the AI service. Confirm ai-assistant-service is running and OPENAI_API_KEY is set.",
          grounded: false,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(question);
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <section className="relative overflow-hidden border-b border-slate-200 bg-white px-4 py-10 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 hero-gradient opacity-70" />
        <motion.div
          className="relative z-10 mx-auto max-w-6xl"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="h-5 w-5 text-brand" />
            <h1 className="font-outfit text-3xl font-semibold text-brand-navy sm:text-4xl">
              AI Chat
            </h1>
          </div>
          <p className="mt-2 max-w-2xl text-slate-500">
            Chat with BankNova Concierge — RAG answers grounded in fee
            schedules, transfer limits, loan FAQs, and KYC policy.
            {user ? ` Signed in as ${user.fullName}.` : ""}
          </p>
        </motion.div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[240px_1fr] lg:px-6">
        {/* Sidebar topics — FinGenie-style companion panel */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <p className="font-outfit mb-3 text-sm font-semibold text-brand-navy">
                Quick topics
              </p>
              <ul className="space-y-2">
                {QUICK_TOPICS.map((topic) => (
                  <li key={topic}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void ask(`Tell me about ${topic}`)}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-slate-600 transition hover:bg-brand-soft hover:text-brand-premium disabled:opacity-50"
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-brand" />
                      {topic}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg bg-brand-soft/60 p-3 text-xs leading-relaxed text-slate-600">
              Answers cite BankNova knowledge docs. They are not live balance or
              transaction data.
            </div>
          </div>
        </aside>

        <div className="flex min-h-[60vh] flex-col">
          <div className="mb-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s.text}
                type="button"
                disabled={busy}
                onClick={() => void ask(s.text)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-left text-xs text-slate-600 shadow-sm transition hover:border-brand/40 hover:bg-brand-soft hover:text-brand-premium disabled:opacity-50"
              >
                <s.icon className="h-3.5 w-3.5 text-brand" />
                {s.text}
              </button>
            ))}
          </div>

          <div
            ref={chatContainerRef}
            className="flex-1 space-y-4 overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex",
                  m.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[85%]",
                    m.role === "user"
                      ? "bg-brand text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700",
                  )}
                >
                  {m.role === "assistant" && (
                    <div className="mb-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                      <Bot className="h-3.5 w-3.5" />
                      Concierge
                      {m.grounded === false && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-700">
                          ungrounded / refused
                        </span>
                      )}
                      {m.grounded === true && m.id !== "welcome" && (
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-700">
                          grounded
                        </span>
                      )}
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {!!m.citations?.length && (
                    <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Sources
                      </p>
                      {m.citations.map((c) => (
                        <div
                          key={c.sourceId}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                        >
                          <p className="text-xs font-medium text-brand">
                            {c.title}
                          </p>
                          <p className="mt-1 line-clamp-3 text-xs text-slate-500">
                            {c.excerpt}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                Retrieving knowledge & generating answer…
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <form
            onSubmit={onSubmit}
            className="mt-4 flex gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
          >
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about fees, loans, transfers…"
              disabled={busy}
              className="border-0 shadow-none focus-visible:ring-0"
            />
            <Button type="submit" disabled={busy || !question.trim()}>
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Ask
            </Button>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}
